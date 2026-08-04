import React, { useState, useEffect } from "react";
import { Award, RefreshCw, Play, Circle, CheckCircle, Gift } from "lucide-react";

interface SimulatorProps {
  weightedPrediction: number[];
  markovPrediction: number[];
}

export default function Simulator({ weightedPrediction, markovPrediction }: SimulatorProps) {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [drawing, setDrawing] = useState<boolean>(false);
  const [drawStep, setDrawStep] = useState<number>(-1); // -1: idle, 0-5: drawing main balls, 6: drawing bonus, 7: completed
  const [drawnBalls, setDrawnBalls] = useState<number[]>([]);
  const [drawnBonus, setDrawnBonus] = useState<number>(0);
  const [activeBallNumber, setActiveBallNumber] = useState<number>(1);
  const [prizeResult, setPrizeResult] = useState<string>("");

  // Number selection handler
  const toggleSelectNumber = (num: number) => {
    if (drawing) return;
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== num));
    } else if (selectedNumbers.length < 6) {
      setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
    }
  };

  // Helper selectors
  const chooseRandom = () => {
    if (drawing) return;
    const pool = Array.from({ length: 55 }, (_, i) => i + 1);
    const chosen: number[] = [];
    while (chosen.length < 6) {
      const idx = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    setSelectedNumbers(chosen.sort((a, b) => a - b));
  };

  const usePrediction = (type: "weighted" | "markov") => {
    if (drawing) return;
    setSelectedNumbers(type === "weighted" ? [...weightedPrediction] : [...markovPrediction]);
  };

  // Run winning numbers draw simulator
  const startDraw = () => {
    if (selectedNumbers.length < 6) return;
    setDrawing(true);
    setDrawStep(0);
    setDrawnBalls([]);
    setDrawnBonus(0);
    setPrizeResult("");
  };

  // Simulate ball drawing interval-by-interval
  useEffect(() => {
    if (!drawing || drawStep < 0) return;

    if (drawStep < 6) {
      // Draw a main ball
      let counter = 0;
      const interval = setInterval(() => {
        // Spin numbers
        setActiveBallNumber(Math.floor(Math.random() * 55) + 1);
        counter++;
        
        if (counter > 15) {
          clearInterval(interval);
          // Pick a unique number not yet drawn
          let newBall = Math.floor(Math.random() * 55) + 1;
          while (drawnBalls.includes(newBall)) {
            newBall = Math.floor(Math.random() * 55) + 1;
          }
          setDrawnBalls((prev) => [...prev, newBall].sort((a, b) => a - b));
          setDrawStep((prev) => prev + 1);
        }
      }, 70);
      return () => clearInterval(interval);
    } else if (drawStep === 6) {
      // Draw bonus ball
      let counter = 0;
      const interval = setInterval(() => {
        setActiveBallNumber(Math.floor(Math.random() * 55) + 1);
        counter++;
        
        if (counter > 15) {
          clearInterval(interval);
          let newBonus = Math.floor(Math.random() * 55) + 1;
          while (drawnBalls.includes(newBonus)) {
            newBonus = Math.floor(Math.random() * 55) + 1;
          }
          setDrawnBonus(newBonus);
          setDrawStep(7);
        }
      }, 70);
      return () => clearInterval(interval);
    } else if (drawStep === 7) {
      // Compute prizes
      setDrawing(false);
      setDrawStep(-1);

      // Analyze match
      const matchedMain = selectedNumbers.filter((n) => drawnBalls.includes(n));
      const matchCount = matchedMain.length;
      const matchedBonus = selectedNumbers.includes(drawnBonus);

      if (matchCount === 6) {
        setPrizeResult("CHÚC MỪNG! Bạn đã trúng giải JACKPOT 1 cực khủng! (6 số chính trùng khớp)");
      } else if (matchCount === 5 && matchedBonus) {
        setPrizeResult("CHÚC MỪNG! Bạn đã trúng giải JACKPOT 2 danh giá! (5 số chính + Số phụ trùng khớp)");
      } else if (matchCount === 5) {
        setPrizeResult("Tuyệt vời! Bạn đã trúng giải Nhất! (Trùng khớp 5 số chính)");
      } else if (matchCount === 4) {
        setPrizeResult("Tuyệt vời! Bạn đã trúng giải Nhì! (Trùng khớp 4 số chính)");
      } else if (matchCount === 3) {
        setPrizeResult("Chúc mừng! Bạn đã trúng giải Ba! (Trùng khớp 3 số chính)");
      } else {
        setPrizeResult("Rất tiếc, bộ số chưa mang lại may mắn. Hãy thử lại lần nữa để kiểm thử nhịp số!");
      }
    }
  }, [drawing, drawStep, drawnBalls, selectedNumbers, drawnBonus]);

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-6" id="simulator-container">
      <div>
        <h3 className="text-lg font-bold text-white">Quay Thử May Mắn (Simulated Lottery)</h3>
        <p className="text-sm text-slate-400">Thử nghiệm bộ số của bạn bằng cách chạy thuật toán quay thưởng ngẫu nhiên chuẩn hóa để kiểm định mức độ trùng khớp.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ball selector */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Chọn dãy số của bạn (Chọn đúng 6 số)</h4>
            <div className="flex gap-2 text-[11px] font-bold">
              <button onClick={chooseRandom} disabled={drawing} className="text-slate-300 hover:text-white border border-white/5 px-2.5 py-1 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] transition-all cursor-pointer">
                Ngẫu nhiên
              </button>
              <button onClick={() => usePrediction("weighted")} disabled={drawing} className="text-emerald-400 hover:text-emerald-300 border border-emerald-500/10 px-2.5 py-1 rounded-xl bg-emerald-500/[0.02] hover:bg-emerald-500/[0.08] transition-all cursor-pointer">
                Dùng số đề xuất
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-11 gap-1.5 p-3.5 bg-white/[0.01] border border-white/5 rounded-2xl">
            {Array.from({ length: 55 }, (_, i) => i + 1).map((num) => {
              const isSelected = selectedNumbers.includes(num);
              return (
                <button
                  key={num}
                  disabled={drawing}
                  onClick={() => toggleSelectNumber(num)}
                  className={`h-7 w-7 rounded-full text-xs font-bold transition-all relative cursor-pointer ${
                    isSelected
                      ? "bg-white text-slate-950 font-black scale-110 shadow-[0_0_10px_rgba(255,255,255,0.4)]"
                      : "bg-white/5 text-slate-300 border border-white/5 hover:border-white/10 hover:bg-white/10"
                  }`}
                >
                  {num.toString().padStart(2, "0")}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Dãy của bạn:</span>
            <div className="flex gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => {
                const num = selectedNumbers[idx];
                return (
                  <span
                    key={idx}
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      num 
                        ? "bg-white text-slate-950 shadow-[0_0_8px_rgba(255,255,255,0.3)] font-black border border-white/10" 
                        : "border border-dashed border-white/10 bg-white/[0.01] text-slate-500"
                    }`}
                  >
                    {num ? num.toString().padStart(2, "0") : "?"}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Draw Panel */}
        <div className="lg:col-span-5 bg-white/[0.01] border border-white/5 rounded-3xl p-5 flex flex-col justify-between space-y-4">
          <div className="text-center space-y-1">
            <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest flex items-center justify-center gap-1">
              <Award className="h-3.5 w-3.5" />
              Lồng Quay Giả Lập Vietlott Power 6/55
            </span>
            <p className="text-xs text-slate-400">Hệ thống quay ngẫu nhiên các quả bóng may mắn</p>
          </div>

          {/* Winning Draw Display balls */}
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className="flex justify-center gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => {
                const ball = drawnBalls[idx];
                const isSpinning = drawing && drawStep === idx;
                return (
                  <span
                    key={idx}
                    className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center text-sm font-black border transition-all duration-300 ${
                      isSpinning
                        ? "bg-emerald-500 text-white animate-spin shadow-[0_0_15px_rgba(16,185,129,0.5)] border-white/25"
                        : ball
                        ? "bg-white text-slate-950 shadow-[0_0_12px_rgba(255,255,255,0.4)] border-white/20"
                        : "bg-white/5 text-slate-500 border-dashed border-white/10"
                    }`}
                  >
                    {isSpinning
                      ? activeBallNumber.toString().padStart(2, "0")
                      : ball
                      ? ball.toString().padStart(2, "0")
                      : "?"}
                  </span>
                );
              })}

              {/* Bonus ball separator */}
              <span className="text-white/20 self-center font-bold px-0.5">|</span>

              {/* Bonus ball */}
              <span
                className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center text-sm font-black border transition-all duration-300 ${
                  drawing && drawStep === 6
                    ? "bg-amber-500 text-white animate-spin shadow-[0_0_15px_rgba(245,158,11,0.5)] border-white/25"
                    : drawnBonus
                    ? "bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)] border-white/20"
                    : "bg-white/5 text-slate-500 border-dashed border-white/10"
                }`}
              >
                {drawing && drawStep === 6
                  ? activeBallNumber.toString().padStart(2, "0")
                  : drawnBonus
                  ? drawnBonus.toString().padStart(2, "0")
                  : "?"}
              </span>
            </div>

            {/* Simulated Live Loading Status */}
            {drawing && (
              <div className="text-xs font-bold text-slate-300 animate-pulse flex items-center gap-1.5 bg-white/[0.04] px-3.5 py-1.5 rounded-xl border border-white/5">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                {drawStep < 6 ? `Đang quay quả bóng số ${drawStep + 1}...` : "Đang quay quả bóng phụ (Bonus)..."}
              </div>
            )}
          </div>

          {/* Draw Trigger & Winning Message */}
          <div className="space-y-3">
            {prizeResult && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-300">
                <Gift className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="font-bold leading-relaxed">{prizeResult}</div>
              </div>
            )}

            <button
              onClick={startDraw}
              disabled={drawing || selectedNumbers.length < 6}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:bg-white/5 disabled:text-slate-500 disabled:shadow-none transition-all cursor-pointer border border-white/10 disabled:border-transparent"
            >
              <Play className="h-4 w-4" />
              Bắt Đầu Quay Thử
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
