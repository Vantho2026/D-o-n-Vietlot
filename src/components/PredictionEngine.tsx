import React, { useState } from "react";
import { LotteryDraw, NumberStats, PairStats } from "../types";
import {
  predictWeightedFrequency,
  predictMarkovChain,
  predictCooccurrenceAffinity,
  predictRandomForest,
  predictNeuralNetwork,
} from "../utils/statistics";
import { BrainCircuit, Cpu, Percent, Link, Award, Loader2, Sparkles, Sliders, Trees, Layers } from "lucide-react";

interface PredictionEngineProps {
  history: LotteryDraw[];
  numberStats: NumberStats[];
  pairStats: PairStats[];
}

export default function PredictionEngine({ history, numberStats, pairStats }: PredictionEngineProps) {
  const [activeModel, setActiveModel] = useState<"weighted" | "markov" | "affinity" | "forest" | "neural" | "ai">("weighted");
  
  // Model 1 params
  const [freqWeight, setFreqWeight] = useState<number>(0.6);
  const [lagWeight, setLagWeight] = useState<number>(0.4);

  // Model 3 params
  const [selectedAnchors, setSelectedAnchors] = useState<number[]>([]);

  // AI results
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");
  const [aiResult, setAiResult] = useState<{
    recommendedNumbers: number[];
    recommendedPairs: [number, number][];
    analysis: string;
  } | null>(null);

  // Compute standard predictions on the fly
  const weightedPrediction = predictWeightedFrequency(history, freqWeight, lagWeight, 6);
  const markovPrediction = predictMarkovChain(history, 6);
  const affinityPrediction = predictCooccurrenceAffinity(history, selectedAnchors, 6);
  const forestPrediction = predictRandomForest(history, 6);
  const neuralPrediction = predictNeuralNetwork(history, 6);

  // Call Gemini backend
  const handleAiPrediction = async () => {
    setAiLoading(true);
    setAiError("");
    setAiResult(null);

    // Prepare inputs
    const recentDraws = history.slice(0, 5);
    const hotNumbers = [...numberStats].sort((a, b) => b.frequency - a.frequency).slice(0, 10);
    const longestGan = [...numberStats].sort((a, b) => b.lag - a.lag).slice(0, 10);
    const topPairs = pairStats.slice(0, 10);
    
    // Simplistic head/tail counts
    const headStats = {};
    const tailStats = {};
    // Calculate simple stats
    numberStats.forEach((s) => {
      const h = Math.floor(s.number / 10);
      const t = s.number % 10;
      // accumulate frequencies
      (headStats as any)[h] = ((headStats as any)[h] || 0) + s.frequency;
      (tailStats as any)[t] = ((tailStats as any)[t] || 0) + s.frequency;
    });

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recentDraws,
          hotNumbers,
          longestGan,
          topPairs,
          headStats,
          tailStats,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAiResult(data);
      } else {
        setAiError(data.error || "Không thể thực hiện dự đoán AI.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError("Lỗi kết nối máy chủ hoặc sự cố mạng. Vui lòng thử lại sau.");
    } finally {
      setAiLoading(false);
    }
  };

  const toggleAnchor = (num: number) => {
    if (selectedAnchors.includes(num)) {
      setSelectedAnchors(selectedAnchors.filter((n) => n !== num));
    } else if (selectedAnchors.length < 3) {
      setSelectedAnchors([...selectedAnchors, num]);
    }
  };

  // Helper to parse simple markdown to HTML elements safely
  const renderMarkdown = (md: string) => {
    return md.split("\n").map((line, i) => {
      let trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-2"></div>;

      // Headers
      if (trimmed.startsWith("###")) {
        return (
          <h5 key={i} className="text-sm font-extrabold text-white mt-4 mb-2 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            {trimmed.replace("###", "").trim()}
          </h5>
        );
      }
      if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
        return (
          <h4 key={i} className="text-base font-extrabold text-emerald-400 border-b border-white/5 pb-1.5 mt-5 mb-3">
            {trimmed.replace(/^[#\s]+/, "").trim()}
          </h4>
        );
      }

      // Bullet points
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const content = trimmed.substring(1).trim();
        return (
          <li key={i} className="text-xs text-slate-300 ml-4 list-disc leading-relaxed my-1.5">
            {parseInlineBold(content)}
          </li>
        );
      }

      // Standard paragraphs
      return (
        <p key={i} className="text-xs text-slate-300 leading-relaxed my-2">
          {parseInlineBold(trimmed)}
        </p>
      );
    });
  };

  // Parse **bold** markers
  const parseInlineBold = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-white font-black">{part}</strong> : part));
  };

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-6" id="prediction-engine-container">
      <div>
        <h3 className="text-lg font-bold text-white">Hệ Thống Mô Hình Dự Đoán Số Học</h3>
        <p className="text-sm text-slate-400">Áp dụng các định luật số học và trí tuệ nhân tạo để tính toán các cặp số có độ nhạy cao trong ngày.</p>
      </div>

      {/* Model Selection grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <button
          onClick={() => setActiveModel("weighted")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "weighted"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Percent className="h-5 w-5 mb-2 text-emerald-400" />
          <span className="text-xs font-extrabold block">Trọng số thống kê</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Tần suất + Độ trễ</span>
        </button>

        <button
          onClick={() => setActiveModel("markov")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "markov"
              ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Cpu className="h-5 w-5 mb-2 text-indigo-400" />
          <span className="text-xs font-extrabold block">Chuỗi Markov</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Chuyển trạng thái</span>
        </button>

        <button
          onClick={() => setActiveModel("affinity")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "affinity"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Link className="h-5 w-5 mb-2 text-amber-400" />
          <span className="text-xs font-extrabold block">Liên Kết Cặp Số</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Cặp đi kèm neo số</span>
        </button>

        <button
          onClick={() => setActiveModel("forest")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "forest"
              ? "border-teal-500/30 bg-teal-500/10 text-teal-300 shadow-[0_0_12px_rgba(20,184,166,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Trees className="h-5 w-5 mb-2 text-teal-400" />
          <span className="text-xs font-extrabold block">Rừng Quyết Định</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Ensemble Trees</span>
        </button>

        <button
          onClick={() => setActiveModel("neural")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "neural"
              ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Layers className="h-5 w-5 mb-2 text-cyan-400" />
          <span className="text-xs font-extrabold block">Mạng Neuron NN</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Trùng lặp Backprop</span>
        </button>

        <button
          onClick={() => setActiveModel("ai")}
          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer ${
            activeModel === "ai"
              ? "border-purple-500/30 bg-purple-500/10 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.15)] font-bold"
              : "border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <BrainCircuit className="h-5 w-5 mb-2 text-purple-400" />
          <span className="text-xs font-extrabold block">Trí Tuệ Nhân Tạo AI</span>
          <span className="text-[9px] opacity-75 mt-0.5 block">Gemini 3.6 Flash</span>
        </button>
      </div>

      {/* Model Contents */}

      {/* Model 1: Weighted */}
      {activeModel === "weighted" && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white/[0.02] p-5 rounded-2xl border border-white/5 space-y-4">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-emerald-400" />
              Thiết lập trọng số mô hình
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Trọng số Tần suất (Xuất hiện nhiều):</span>
                  <span className="font-bold text-emerald-400">{Math.round(freqWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={freqWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setFreqWeight(val);
                    setLagWeight(parseFloat((1 - val).toFixed(1)));
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Trọng số Độ trễ (Lô gan nuôi):</span>
                  <span className="font-bold text-emerald-400">{Math.round(lagWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={lagWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setLagWeight(val);
                    setFreqWeight(parseFloat((1 - val).toFixed(1)));
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-500">
              *Mô hình tính toán bằng cách chuẩn hoá chỉ số tần suất xuất hiện và thời gian gan hiện tại của cả 55 số về thang điểm [0, 1] rồi áp dụng trọng số bạn chọn. Số có tổng điểm cao nhất sẽ được đề xuất.
            </p>
          </div>

          <div className="p-6 border border-emerald-500/20 bg-emerald-500/[0.03] rounded-2xl space-y-4 text-center">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Bộ Số Đề Xuất (Mô Hình Trọng Số)</span>
            <div className="flex justify-center gap-2.5">
              {weightedPrediction.map((num) => (
                <span
                  key={num}
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm sm:text-base font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] border border-white/20"
                >
                  {num.toString().padStart(2, "0")}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              Các con số trên đại diện cho sự phối hợp tối ưu giữa tần suất ra đều đặn và chu kỳ nhịp nghỉ rơi vào khoảng chín muồi thích hợp (chu kỳ gan từ 4 đến 14 ngày).
            </div>
          </div>
        </div>
      )}

      {/* Model 2: Markov Chain */}
      {activeModel === "markov" && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-slate-400 leading-relaxed">
            <strong>Giới thiệu mô hình chuỗi Markov:</strong> Mô hình này lưu vết và tính toán ma trận xác suất chuyển đổi trạng thái của giải thưởng. Nếu số <strong>X</strong> xuất hiện ở kỳ quay <strong>i</strong>, mô hình sẽ tính toán tần suất xuất hiện của các số khác ở kỳ quay <strong>i+1</strong> liền sau đó. Bằng cách tổng hợp ma trận chuyển đổi từ 6 số của kỳ quay mới nhất hôm nay, mô hình dự đoán được dãy số tiếp theo có xác suất liên tiếp cao nhất.
          </div>

          <div className="p-6 border border-indigo-500/20 bg-indigo-500/[0.03] rounded-2xl space-y-4 text-center">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Bộ Số Đề Xuất (Markov Chain)</span>
            <div className="flex justify-center gap-2.5">
              {markovPrediction.map((num) => (
                <span
                  key={num}
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm sm:text-base font-black shadow-[0_0_15px_rgba(99,102,241,0.4)] border border-white/20"
                >
                  {num.toString().padStart(2, "0")}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              Dãy số được dự đoán dựa trên ma trận chuyển tiếp lũy tích từ kỳ quay #{(history[0]?.drawId || 0)} gần nhất. Mô hình bỏ qua các biến thiên độc lập rời rạc và tập trung vào các mắt xích liên hệ chu kỳ quay.
            </div>
          </div>
        </div>
      )}

      {/* Model 3: Affinity Co-occurrence */}
      {activeModel === "affinity" && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white/[0.02] p-5 rounded-2xl border border-white/5 space-y-3.5">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Chọn các số làm "Số Neo" (Tối đa 3 số)
            </h4>
            <p className="text-xs text-slate-400">
              Chọn từ 1 đến 3 con số mà bạn linh cảm hoặc thích nhất. Mô hình sẽ tìm kiếm các con số còn lại có tần suất liên kết đi kèm nhiều nhất với những số neo này trong lịch sử.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {Array.from({ length: 55 }, (_, i) => i + 1).map((num) => {
                const isSelected = selectedAnchors.includes(num);
                const disabled = !isSelected && selectedAnchors.length >= 3;
                return (
                  <button
                    key={num}
                    onClick={() => toggleAnchor(num)}
                    disabled={disabled}
                    className={`h-7 w-7 rounded-lg text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-amber-500 text-white font-black scale-110 shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                        : disabled
                        ? "bg-white/5 text-slate-600 border border-dashed border-white/5 cursor-not-allowed"
                        : "bg-white/5 text-slate-300 border border-white/5 hover:border-amber-500/30 hover:bg-white/10 cursor-pointer"
                    }`}
                  >
                    {num.toString().padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 border border-amber-500/20 bg-amber-500/[0.03] rounded-2xl space-y-4 text-center">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest block">Bộ Số Đề Xuất (Liên Kết Cặp)</span>
            <div className="flex justify-center gap-2.5">
              {affinityPrediction.map((num) => {
                const isAnchor = selectedAnchors.includes(num);
                return (
                  <span
                    key={num}
                    className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center text-sm sm:text-base font-black shadow-md border border-white/20 ${
                      isAnchor ? "bg-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "bg-white/10 text-white border border-white/10"
                    }`}
                  >
                    {num.toString().padStart(2, "0")}
                  </span>
                );
              })}
            </div>
            <div className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              {selectedAnchors.length > 0 ? (
                <span>
                  Các số màu vàng là <strong>Số Neo</strong> bạn chọn. Các số màu trong suốt là các số có mối quan hệ đồng hành lớn nhất với chúng (đã ra cùng nhau tổng cộng nhiều lần nhất trong lịch sử giải thưởng).
                </span>
              ) : (
                "Vui lòng chọn ít nhất 1 Số Neo để kích hoạt phân tích mối liên kết co-occurrence."
              )}
            </div>
          </div>
        </div>
      )}

      {/* Model 4: Random Forest (Rừng Quyết Định) */}
      {activeModel === "forest" && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-slate-400 leading-relaxed">
            <strong>Giới thiệu mô hình Rừng Quyết Định (Random Forest):</strong> Mô hình này triển khai một cấu trúc <strong>Ensemble (Học máy kết hợp)</strong> gồm 6 cây quyết định ngẫu nhiên hoạt động độc lập. Mỗi cây kiểm tra một tập tiêu chí số học khác nhau (như tần suất lũy kế, nhịp gan từ 5-12 kỳ, độ ổn định chu kỳ thông qua độ lệch chuẩn khoảng cách, và đà tăng momentum trong 15 kỳ gần nhất) để bỏ phiếu cho các số có xác suất rơi cao nhất. Mô hình kết hợp này giảm thiểu rủi ro quá khớp (overfitting) của từng chỉ báo đơn lẻ.
          </div>

          <div className="p-6 border border-teal-500/20 bg-teal-500/[0.03] rounded-2xl space-y-4 text-center">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest block">Bộ Số Đề Xuất (Random Forest)</span>
            <div className="flex justify-center gap-2.5">
              {forestPrediction.map((num) => (
                <span
                  key={num}
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-teal-500 text-white flex items-center justify-center text-sm sm:text-base font-black shadow-[0_0_15px_rgba(20,184,166,0.4)] border border-white/20"
                >
                  {num.toString().padStart(2, "0")}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              <strong>So sánh với Markov Chain:</strong> Trái ngược với chuỗi Markov vốn phụ thuộc tuyệt đối vào mối liên hệ chuyển trạng thái kế tiếp từ kỳ quay mới nhất, Rừng Quyết Định cân đối đa chiều giữa lịch sử xa, chu kỳ gan, độ lệch phân tán và xu hướng ngắn hạn của từng số độc lập.
            </div>
          </div>
        </div>
      )}

      {/* Model 5: Neural Network (Mạng Neuron Nhân Tạo) */}
      {activeModel === "neural" && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-slate-400 leading-relaxed">
            <strong>Giới thiệu mô hình Mạng Neuron Nhân Tạo (Neural Network):</strong> Mô hình sử dụng một mạng truyền thẳng đa lớp <strong>MLP (Multi-Layer Perceptron)</strong> với 3 neuron đầu vào (tần suất chuẩn hóa, độ trễ chuẩn hóa, độ lệch chuẩn chu kỳ), 1 lớp ẩn gồm 4 neuron kích hoạt phi tuyến bằng hàm <strong>Sigmoid</strong>, và 1 neuron đầu ra. Mạng được trực tiếp huấn luyện trực tuyến trên client thông qua thuật toán <strong>Lan truyền ngược (Backpropagation)</strong> và hạ độ dốc gradient trên 20 kỳ quay lịch sử gần nhất để tự động tối ưu hóa các trọng số liên kết (synapses weights).
          </div>

          <div className="p-6 border border-cyan-500/20 bg-cyan-500/[0.03] rounded-2xl space-y-4 text-center">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Bộ Số Đề Xuất (Neural Network)</span>
            <div className="flex justify-center gap-2.5">
              {neuralPrediction.map((num) => (
                <span
                  key={num}
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-cyan-500 text-white flex items-center justify-center text-sm sm:text-base font-black shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-white/20"
                >
                  {num.toString().padStart(2, "0")}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              <strong>So sánh với Markov Chain:</strong> Markov Chain chỉ tìm kiếm mối tương quan tần suất chuyển trạng thái 1-1, trong khi Mạng Neuron ánh xạ các đặc trưng phi tuyến tính phức tạp từ toàn diện chu kỳ số học để đưa ra quyết định tối ưu có tính học máy cao nhất.
            </div>
          </div>
        </div>
      )}

      {/* Model 6: AI Gemini */}
      {activeModel === "ai" && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-slate-300 leading-relaxed flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <strong className="text-white">Mô hình Trí tuệ nhân tạo Gemini 3.6 Flash:</strong>
              <p className="text-slate-400">
                Gửi toàn bộ nhịp điệu quay gần đây, phân bổ đầu đuôi, danh sách lô gan lì đỉnh cao và ma trận co-occurrence liên kết cặp về máy chủ. Mô hình sẽ phân tích toàn diện, viết báo cáo phân tích số học chuyên sâu bằng tiếng Việt và đề xuất các tổ hợp may mắn.
              </p>
            </div>
            <button
              onClick={handleAiPrediction}
              disabled={aiLoading}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(168,85,247,0.3)] disabled:bg-purple-400/20 disabled:text-purple-300/40 shrink-0 self-start md:self-center transition-all cursor-pointer border border-purple-500/20"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang phân tích...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Chạy AI Phân Tích
                </>
              )}
            </button>
          </div>

          {aiError && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl text-xs text-rose-300">
              {aiError}
            </div>
          )}

          {aiLoading && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
              <div className="text-sm font-bold text-white">Trí tuệ nhân tạo đang phân tích ma trận dữ liệu...</div>
              <p className="text-xs text-slate-400 text-center max-w-xs leading-relaxed">
                Đang đối chiếu nhịp chu kỳ số học, kiểm tra phân bổ chuẩn Gaussian và tổng hợp đề xuất cặp số song thủ tối ưu.
              </p>
            </div>
          )}

          {aiResult && (
            <div className="space-y-6 animate-fade-in" id="ai-results-wrapper">
              {/* Recommended balls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 border border-purple-500/20 bg-purple-500/[0.03] rounded-2xl space-y-3 text-center">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-widest block">Bộ Số Đề Xuất (AI khuyên dùng)</span>
                  <div className="flex justify-center gap-2">
                    {aiResult.recommendedNumbers.map((num) => (
                      <span
                        key={num}
                        className="h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs sm:text-sm font-black shadow-[0_0_12px_rgba(168,85,247,0.4)] border border-white/20"
                      >
                        {num.toString().padStart(2, "0")}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">Dãy số chính tối ưu 6 số chính của Power 6/55</span>
                </div>

                <div className="p-5 border border-purple-500/20 bg-purple-500/[0.03] rounded-2xl space-y-3 text-center">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-widest block">3 Cặp Song Thủ AI Khuyên Nuôi</span>
                  <div className="flex justify-center gap-3">
                    {aiResult.recommendedPairs.map((pair, idx) => (
                      <div key={idx} className="flex gap-1 bg-white/5 p-1.5 rounded-full border border-purple-500/20 shadow-xs">
                        <span className="h-7 w-7 rounded-full bg-white/10 text-white flex items-center justify-center text-xs font-bold border border-white/5">
                          {pair[0]?.toString().padStart(2, "0")}
                        </span>
                        <span className="h-7 w-7 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                          {pair[1]?.toString().padStart(2, "0")}
                        </span>
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">Các cặp có tỷ lệ đồng hành và tính Markov chuyển tiếp mạnh</span>
                </div>
              </div>

              {/* Full analytical report */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-widest border-b border-white/5 pb-2.5 mb-2">
                  <BrainCircuit className="h-4 w-4" />
                  Báo Cáo Phân Tích Số Học AI Chuyên Sâu
                </div>
                <div className="prose prose-sm max-w-none text-slate-300">
                  {renderMarkdown(aiResult.analysis)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
