/**
 * Types for Lottery Analysis & Prediction
 */

export interface LotteryDraw {
  date: string; // DD/MM/YYYY
  drawId: number; // Kỳ quay
  numbers: number[]; // Main 6 numbers sorted ascending
  bonus: number; // Bonus number after |
}

export interface NumberStats {
  number: number;
  frequency: number; // Số lần xuất hiện
  percentage: number; // Tỷ lệ %
  lastAppearance: number; // Kỳ quay xuất hiện gần nhất
  lag: number; // Số kỳ chưa ra (Gan)
  maxLag?: number; // Gan cực đại (ước tính hoặc tính trong tập mẫu)
}

export interface PairStats {
  num1: number;
  num2: number;
  frequency: number; // Số lần đi cùng nhau
  percentage: number;
  lastDrawId?: number;
  lastDate?: string;
}

export interface PredictionModel {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface AIPredictionResult {
  recommendedNumbers: number[];
  recommendedPairs: [number, number][];
  analysis: string; // Markdown text from Gemini
  timestamp: string;
}
