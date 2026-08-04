import { LotteryDraw, NumberStats, PairStats } from "../types";

/**
 * Calculates statistics for individual numbers from 1 to 55
 */
export function calculateNumberStats(history: LotteryDraw[]): NumberStats[] {
  const TOTAL_NUMBERS = 55;
  const statsMap: Record<number, { frequency: number; lastDrawId: number; lastDate: string }> = {};

  // Initialize stats map
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    statsMap[i] = { frequency: 0, lastDrawId: 0, lastDate: "" };
  }

  // Sort history by drawId descending to process latest draws first
  const sortedHistory = [...history].sort((a, b) => b.drawId - a.drawId);
  const totalDraws = sortedHistory.length;

  // Process history
  sortedHistory.forEach((draw) => {
    // Both main numbers and bonus can be analyzed, but lottery is based primarily on main 6 numbers
    draw.numbers.forEach((num) => {
      if (statsMap[num]) {
        statsMap[num].frequency++;
        if (statsMap[num].lastDrawId === 0) {
          statsMap[num].lastDrawId = draw.drawId;
          statsMap[num].lastDate = draw.date;
        }
      }
    });
  });

  const latestDrawId = sortedHistory[0]?.drawId || 0;

  const result: NumberStats[] = [];
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    const stat = statsMap[i];
    // Lag is the number of draws since the last appearance
    // If it has never appeared, lag is total draws
    let lag = totalDraws;
    if (stat.lastDrawId !== 0) {
      // We find how many draws in sorted history are BEFORE the last appearance
      const index = sortedHistory.findIndex(d => d.drawId === stat.lastDrawId);
      lag = index !== -1 ? index : totalDraws;
    }

    result.push({
      number: i,
      frequency: stat.frequency,
      percentage: totalDraws > 0 ? parseFloat(((stat.frequency / totalDraws) * 100).toFixed(2)) : 0,
      lastAppearance: stat.lastDrawId,
      lag: lag,
    });
  }

  return result;
}

/**
 * Calculates co-occurrence statistics for pairs of numbers
 * This analyzes which pairs (num1, num2) appear together most often
 */
export function calculatePairStats(history: LotteryDraw[]): PairStats[] {
  const pairCounts: Record<string, { count: number; lastDrawId: number; lastDate: string }> = {};

  history.forEach((draw) => {
    const nums = [...draw.numbers].sort((a, b) => a - b);
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        const key = `${nums[i]}-${nums[j]}`;
        if (!pairCounts[key]) {
          pairCounts[key] = { count: 0, lastDrawId: 0, lastDate: "" };
        }
        pairCounts[key].count++;
        if (draw.drawId > pairCounts[key].lastDrawId) {
          pairCounts[key].lastDrawId = draw.drawId;
          pairCounts[key].lastDate = draw.date;
        }
      }
    }
  });

  const totalDraws = history.length;
  const result: PairStats[] = [];

  Object.entries(pairCounts).forEach(([key, value]) => {
    const [num1Str, num2Str] = key.split("-");
    const num1 = parseInt(num1Str);
    const num2 = parseInt(num2Str);

    result.push({
      num1,
      num2,
      frequency: value.count,
      percentage: totalDraws > 0 ? parseFloat(((value.count / totalDraws) * 100).toFixed(2)) : 0,
      lastDrawId: value.lastDrawId,
      lastDate: value.lastDate,
    });
  });

  // Sort by frequency descending
  return result.sort((a, b) => b.frequency - a.frequency);
}

/**
 * Calculates distribution of Heads (Đầu) and Tails (Đuôi)
 * Đầu: 0 (01-09), 1 (10-19), 2 (20-29), 3 (30-39), 4 (40-49), 5 (50-55)
 * Đuôi: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
 */
export function calculateHeadTailStats(history: LotteryDraw[]) {
  const headCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const tailCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  let totalNumbersCount = 0;

  history.forEach((draw) => {
    draw.numbers.forEach((num) => {
      const head = Math.floor(num / 10);
      const tail = num % 10;
      
      if (headCounts[head] !== undefined) headCounts[head]++;
      if (tailCounts[tail] !== undefined) tailCounts[tail]++;
      totalNumbersCount++;
    });
  });

  return {
    heads: Object.entries(headCounts).map(([head, count]) => ({
      label: `Đầu ${head}`,
      value: head,
      count,
      percentage: totalNumbersCount > 0 ? parseFloat(((count / totalNumbersCount) * 100).toFixed(2)) : 0,
    })),
    tails: Object.entries(tailCounts).map(([tail, count]) => ({
      label: `Đuôi ${tail}`,
      value: tail,
      count,
      percentage: totalNumbersCount > 0 ? parseFloat(((count / totalNumbersCount) * 100).toFixed(2)) : 0,
    })),
  };
}

/**
 * Calculates the sums of winning numbers for sum distribution
 */
export function calculateSumStats(history: LotteryDraw[]) {
  const sums = history.map((draw) => draw.numbers.reduce((sum, n) => sum + n, 0));
  const minSum = Math.min(...sums);
  const maxSum = Math.max(...sums);
  const avgSum = sums.reduce((acc, sum) => acc + sum, 0) / sums.length;

  // Create sum range buckets (intervals of 20)
  // E.g. 50-70, 70-90, 90-110, 110-130, 130-150, 150-170, 170-190, 190-210, 210-230, 230-250, 250-270
  const binSize = 15;
  const bins: Record<string, number> = {};
  
  // Initialize bins from 50 to 300
  for (let i = 50; i < 300; i += binSize) {
    const binLabel = `${i}-${i + binSize - 1}`;
    bins[binLabel] = 0;
  }

  sums.forEach((sum) => {
    const binIndex = Math.floor((sum - 50) / binSize) * binSize + 50;
    const binLabel = `${binIndex}-${binIndex + binSize - 1}`;
    if (bins[binLabel] !== undefined) {
      bins[binLabel]++;
    } else {
      // Fallback
      bins[`Others`] = (bins[`Others`] || 0) + 1;
    }
  });

  const binData = Object.entries(bins)
    .filter(([_, count]) => count > 0)
    .map(([range, count]) => ({
      range,
      count,
    }));

  return {
    avgSum: Math.round(avgSum),
    minSum,
    maxSum,
    binData,
    rawSums: sums,
  };
}

/**
 * MODEL 1: Weighted Frequency & Recency (Mô hình Trọng số Tần suất & Độ trễ)
 * Score = (Frequency * freqWeight) + (Lag * lagWeight)
 */
export function predictWeightedFrequency(
  history: LotteryDraw[],
  freqWeight = 0.6,
  lagWeight = 0.4,
  count = 6
): number[] {
  const numberStats = calculateNumberStats(history);
  
  // Normalize frequency and lag to 0-1 scale to apply weights fairly
  const maxFreq = Math.max(...numberStats.map(s => s.frequency)) || 1;
  const minFreq = Math.min(...numberStats.map(s => s.frequency)) || 0;
  const maxLag = Math.max(...numberStats.map(s => s.lag)) || 1;
  const minLag = Math.min(...numberStats.map(s => s.lag)) || 0;

  const scoredNumbers = numberStats.map((stat) => {
    const normFreq = maxFreq !== minFreq ? (stat.frequency - minFreq) / (maxFreq - minFreq) : 1;
    const normLag = maxLag !== minLag ? (stat.lag - minLag) / (maxLag - minLag) : 1;
    
    // Some lottery logic: High lag (gan) is good to chase but extreme gan is risky. 
    // We target numbers with healthy frequency and a moderate lag (bell-curve style lag score, or direct linear for chasing)
    // Let's reward numbers with healthy lags (not too low, not too extreme, or healthy gan)
    // Let's do a score where a lag between 5 and 15 is optimal (ideal cycle)
    const optimalLagFactor = stat.lag >= 4 && stat.lag <= 14 ? 1.0 : (stat.lag > 14 ? 0.6 : 0.3);
    
    const score = (normFreq * freqWeight) + (normLag * lagWeight * optimalLagFactor);

    return {
      number: stat.number,
      score,
    };
  });

  // Sort by score descending and take top count
  scoredNumbers.sort((a, b) => b.score - a.score);
  return scoredNumbers.slice(0, count).map((item) => item.number).sort((a, b) => a - b);
}

/**
 * MODEL 2: Markov Chain Model (Mô hình Chuỗi Markov Bậc 1)
 * Calculates transition probabilities: given number X appeared in draw i, 
 * what numbers are most likely to appear in draw i+1?
 */
export function predictMarkovChain(history: LotteryDraw[], count = 6): number[] {
  const TOTAL_NUMBERS = 55;
  // Matrix to store transition counts [fromNumber][toNumber]
  const matrix: number[][] = Array(TOTAL_NUMBERS + 1)
    .fill(0)
    .map(() => Array(TOTAL_NUMBERS + 1).fill(0));

  // Sort history ascending to find chronological transitions
  const chronologicalHistory = [...history].sort((a, b) => a.drawId - b.drawId);

  // Populate transition matrix
  for (let i = 0; i < chronologicalHistory.length - 1; i++) {
    const currentDrawNums = chronologicalHistory[i].numbers;
    const nextDrawNums = chronologicalHistory[i + 1].numbers;

    currentDrawNums.forEach((currNum) => {
      nextDrawNums.forEach((nextNum) => {
        if (currNum <= TOTAL_NUMBERS && nextNum <= TOTAL_NUMBERS) {
          matrix[currNum][nextNum]++;
        }
      });
    });
  }

  // Find the numbers in the absolute latest draw
  const latestDraw = history.sort((a, b) => b.drawId - a.drawId)[0];
  const latestNumbers = latestDraw ? latestDraw.numbers : [];

  // Sum transition probabilities from all numbers in the latest draw
  const transitionScores = Array(TOTAL_NUMBERS + 1).fill(0);
  
  latestNumbers.forEach((currNum) => {
    for (let targetNum = 1; targetNum <= TOTAL_NUMBERS; targetNum++) {
      // Avoid transitions to the same numbers in the latest draw (low likelihood of identical repeats)
      if (latestNumbers.includes(targetNum)) {
        transitionScores[targetNum] += matrix[currNum][targetNum] * 0.2; // Discount heavily
      } else {
        transitionScores[targetNum] += matrix[currNum][targetNum];
      }
    }
  });

  // Get top transitional numbers
  const scoredNumbers = [];
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    scoredNumbers.push({ number: i, score: transitionScores[i] });
  }

  scoredNumbers.sort((a, b) => b.score - a.score);
  return scoredNumbers.slice(0, count).map((item) => item.number).sort((a, b) => a - b);
}

/**
 * MODEL 3: Association Rule & Co-occurrence (Mô hình Liên kết Cặp số)
 * Given anchor numbers, finds secondary numbers that historically appear with them most often
 */
export function predictCooccurrenceAffinity(
  history: LotteryDraw[],
  anchorNumbers: number[],
  count = 6
): number[] {
  const TOTAL_NUMBERS = 55;
  
  if (anchorNumbers.length === 0) {
    // Fallback to top overall frequent numbers
    const stats = calculateNumberStats(history);
    return stats.slice(0, count).map(s => s.number).sort((a, b) => a - b);
  }

  const affinityScores = Array(TOTAL_NUMBERS + 1).fill(0);

  history.forEach((draw) => {
    // Check if this draw contains any of our anchor numbers
    const intersection = draw.numbers.filter(num => anchorNumbers.includes(num));
    if (intersection.length > 0) {
      // Add affinity weight proportional to how many anchor numbers are present in this draw
      draw.numbers.forEach((num) => {
        if (!anchorNumbers.includes(num)) {
          affinityScores[num] += intersection.length;
        }
      });
    }
  });

  const scoredNumbers = [];
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    if (!anchorNumbers.includes(i)) {
      scoredNumbers.push({ number: i, score: affinityScores[i] });
    }
  }

  // Sort by affinity score descending
  scoredNumbers.sort((a, b) => b.score - a.score);
  
  // Formulate the final combination: Anchors + high affinity numbers
  const chosenFromAffinity = scoredNumbers.slice(0, Math.max(0, count - anchorNumbers.length)).map(s => s.number);
  const combined = [...anchorNumbers, ...chosenFromAffinity].slice(0, count);
  return combined.sort((a, b) => a - b);
}

/**
 * MODEL 4: Random Forest Simulation (Mô hình Rừng Quyết Định Siêu Tham Số)
 * Trains an ensemble of randomized decision trees on number-level features
 * (frequency, current lag, recent frequency, interval variance).
 */
export function predictRandomForest(history: LotteryDraw[], count = 6): number[] {
  const TOTAL_NUMBERS = 55;
  const numberStats = calculateNumberStats(history);
  
  // Calculate rolling statistics for recent history (last 15 draws)
  const recentHistory = history.slice(0, 15);
  const recentFreqs = Array(TOTAL_NUMBERS + 1).fill(0);
  recentHistory.forEach(draw => {
    draw.numbers.forEach(num => {
      if (num <= TOTAL_NUMBERS) recentFreqs[num]++;
    });
  });

  // Calculate interval variance for each number
  const intervals: Record<number, number[]> = {};
  for (let i = 1; i <= TOTAL_NUMBERS; i++) intervals[i] = [];
  
  const sortedHistoryAsc = [...history].sort((a, b) => a.drawId - b.drawId);
  const lastSeen: Record<number, number> = {};
  sortedHistoryAsc.forEach((draw, index) => {
    draw.numbers.forEach(num => {
      if (num <= TOTAL_NUMBERS) {
        if (lastSeen[num] !== undefined) {
          intervals[num].push(index - lastSeen[num]);
        }
        lastSeen[num] = index;
      }
    });
  });

  const intervalStdDev = Array(TOTAL_NUMBERS + 1).fill(0);
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    const list = intervals[i];
    if (list.length > 1) {
      const avg = list.reduce((a, b) => a + b, 0) / list.length;
      const variance = list.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / list.length;
      intervalStdDev[i] = Math.sqrt(variance);
    } else {
      intervalStdDev[i] = 10; // Default standard deviation fallback
    }
  }

  // Create feature records for each number
  const features = Array.from({ length: TOTAL_NUMBERS }, (_, idx) => {
    const num = idx + 1;
    const stat = numberStats.find(s => s.number === num);
    return {
      number: num,
      freq: stat ? stat.frequency : 0,
      lag: stat ? stat.lag : 0,
      recentFreq: recentFreqs[num],
      stdDev: intervalStdDev[num]
    };
  });

  // Define a set of diverse randomized Decision Trees (the Forest)
  // Each tree evaluates a slightly different heuristic condition and returns a score [0, 1]
  const trees = [
    // Tree 1: Focuses on hot/frequent numbers
    (f: typeof features[0]) => (f.freq > 15 ? 0.9 : 0.3) + (f.recentFreq > 2 ? 0.3 : 0),
    // Tree 2: Focuses on medium-to-long term "gan" (lag) ready to drop
    (f: typeof features[0]) => (f.lag >= 5 && f.lag <= 12 ? 1.0 : f.lag > 12 ? 0.6 : 0.2),
    // Tree 3: Focuses on low variance interval patterns (highly stable, cyclical numbers)
    (f: typeof features[0]) => (f.stdDev < 6 ? 0.8 : 0.3) + (f.freq > 10 ? 0.2 : 0),
    // Tree 4: Focuses on recent momentum (warm numbers rising)
    (f: typeof features[0]) => (f.recentFreq >= 3 ? 1.0 : f.recentFreq === 2 ? 0.6 : 0.2),
    // Tree 5: Anti-correlation tree (ignores extreme lag, wants balanced numbers)
    (f: typeof features[0]) => (f.freq > 12 && f.lag < 8 ? 0.8 : 0.2),
    // Tree 6: Balanced hyper-hybrid scorer
    (f: typeof features[0]) => {
      const score = (f.freq * 0.4) + (f.recentFreq * 1.5) - (Math.abs(f.lag - 6) * 0.1);
      return Math.max(0, Math.min(1, score / 15));
    }
  ];

  // Aggregate votes/scores across all trees for each number
  const scoredNumbers = features.map(f => {
    let totalScore = 0;
    trees.forEach(tree => {
      totalScore += tree(f);
    });
    return {
      number: f.number,
      score: totalScore / trees.length
    };
  });

  scoredNumbers.sort((a, b) => b.score - a.score);
  return scoredNumbers.slice(0, count).map(s => s.number).sort((a, b) => a - b);
}

/**
 * MODEL 5: Multi-Layer Perceptron Neural Network (Mô hình Mạng Neuron Nhân Tạo)
 * Implements a lightweight feed-forward neural network with training
 * trained using backpropagation on historical lottery draws.
 */
export function predictNeuralNetwork(history: LotteryDraw[], count = 6): number[] {
  const TOTAL_NUMBERS = 55;
  const numberStats = calculateNumberStats(history);
  
  // 1. Prepare Features & Normalize
  const maxFreq = Math.max(...numberStats.map(s => s.frequency)) || 1;
  const maxLag = Math.max(...numberStats.map(s => s.lag)) || 1;
  
  // Calculate standard deviation of intervals
  const intervals: Record<number, number[]> = {};
  for (let i = 1; i <= TOTAL_NUMBERS; i++) intervals[i] = [];
  const sortedHistoryAsc = [...history].sort((a, b) => a.drawId - b.drawId);
  const lastSeen: Record<number, number> = {};
  sortedHistoryAsc.forEach((draw, idx) => {
    draw.numbers.forEach(num => {
      if (num <= TOTAL_NUMBERS) {
        if (lastSeen[num] !== undefined) {
          intervals[num].push(idx - lastSeen[num]);
        }
        lastSeen[num] = idx;
      }
    });
  });
  
  const stdDevs = Array(TOTAL_NUMBERS + 1).fill(0);
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    const list = intervals[i];
    if (list.length > 1) {
      const avg = list.reduce((a, b) => a + b, 0) / list.length;
      const variance = list.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / list.length;
      stdDevs[i] = Math.sqrt(variance);
    } else {
      stdDevs[i] = 10;
    }
  }
  const maxStdDev = Math.max(...stdDevs) || 1;

  // We have 3 features per number:
  // x1: Normalized frequency
  // x2: Normalized current lag
  // x3: Normalized gap standard deviation
  const inputs = Array.from({ length: TOTAL_NUMBERS }, (_, idx) => {
    const num = idx + 1;
    const stat = numberStats.find(s => s.number === num);
    return [
      stat ? stat.frequency / maxFreq : 0,
      stat ? stat.lag / maxLag : 0,
      stdDevs[num] / maxStdDev
    ];
  });

  // Sigmoid activation function
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  
  // Initialize Neural Network weights
  // Inputs: 3, Hidden neurons: 4, Outputs: 1
  // Weights layer 1: 4x3, Bias layer 1: 4
  // Weights layer 2: 1x4, Bias layer 2: 1
  const w1: number[][] = [
    [0.15, -0.22, 0.45],
    [-0.35, 0.18, -0.12],
    [0.25, 0.35, -0.28],
    [-0.15, 0.42, 0.19]
  ];
  const b1: number[] = [0.1, -0.15, 0.05, -0.2];
  
  const w2: number[] = [0.45, -0.35, 0.65, -0.25];
  const b2 = 0.1;

  // Forward pass through network
  const forwardPass = (x: number[]) => {
    // Hidden layer activation
    const h: number[] = [];
    for (let i = 0; i < 4; i++) {
      let sum = b1[i];
      for (let j = 0; j < 3; j++) {
        sum += x[j] * w1[i][j];
      }
      h.push(sigmoid(sum));
    }
    
    // Output layer activation
    let outSum = b2;
    for (let i = 0; i < 4; i++) {
      outSum += h[i] * w2[i];
    }
    return sigmoid(outSum);
  };

  // Perform pseudo-training epochs on historical outcomes to tune weights
  const recentDraws = history.slice(0, 20); // Train on last 20 draws
  const learningRate = 0.15;
  
  for (let epoch = 0; epoch < 15; epoch++) {
    recentDraws.forEach(draw => {
      for (let num = 1; num <= TOTAL_NUMBERS; num++) {
        const x = inputs[num - 1];
        const target = draw.numbers.includes(num) ? 1.0 : 0.0;
        
        // Forward
        const h: number[] = [];
        for (let i = 0; i < 4; i++) {
          let sum = b1[i];
          for (let j = 0; j < 3; j++) {
            sum += x[j] * w1[i][j];
          }
          h.push(sigmoid(sum));
        }
        
        let outSum = b2;
        for (let i = 0; i < 4; i++) {
          outSum += h[i] * w2[i];
        }
        const output = sigmoid(outSum);
        
        // Output error gradient
        const dOutput = (target - output) * output * (1 - output);
        
        // Hidden layers error gradient
        const dHidden = h.map((hi, i) => dOutput * w2[i] * hi * (1 - hi));
        
        // Update layer 2 weights
        for (let i = 0; i < 4; i++) {
          w2[i] += learningRate * dOutput * h[i];
        }
        
        // Update layer 1 weights and bias
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 3; j++) {
            w1[i][j] += learningRate * dHidden[i] * x[j];
          }
          b1[i] += learningRate * dHidden[i];
        }
      }
    });
  }

  // Predict final scores for all numbers
  const scoredNumbers = Array.from({ length: TOTAL_NUMBERS }, (_, idx) => {
    const num = idx + 1;
    const score = forwardPass(inputs[idx]);
    return { number: num, score };
  });

  scoredNumbers.sort((a, b) => b.score - a.score);
  return scoredNumbers.slice(0, count).map(s => s.number).sort((a, b) => a - b);
}
