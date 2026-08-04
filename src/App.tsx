import React, { useState, useEffect, useMemo } from "react";
import { LotteryDraw } from "./types";
import { INITIAL_LOTTERY_HISTORY } from "./data/lotteryHistory";
import { calculateNumberStats, calculatePairStats, predictWeightedFrequency, predictMarkovChain } from "./utils/statistics";
import OverviewStats from "./components/OverviewStats";
import AnalysisTabs from "./components/AnalysisTabs";
import PredictionEngine from "./components/PredictionEngine";
import Simulator from "./components/Simulator";
import HistoryList from "./components/HistoryList";
import PrizeRegulations from "./components/PrizeRegulations";
import AutoScheduler from "./components/AutoScheduler";
import { Activity, ShieldCheck, Database, CalendarDays, BarChart4, Award, Bell, X, Sparkles } from "lucide-react";

export default function App() {
  // State for merged history (Initial static + local custom draws)
  const [history, setHistory] = useState<LotteryDraw[]>(INITIAL_LOTTERY_HISTORY);
  const [hasCustomDraws, setHasCustomDraws] = useState<boolean>(false);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<{ type: "success" | "error"; text: string; warning?: string } | null>(null);
  const [newDrawsAlert, setNewDrawsAlert] = useState<{ drawId: number; date: string; count: number } | null>(null);

  // Load custom draws from LocalStorage on mount and trigger silent auto check if enabled
  useEffect(() => {
    let currentHistory = INITIAL_LOTTERY_HISTORY;
    const saved = localStorage.getItem("vietlott_custom_draws");
    if (saved) {
      try {
        const parsed: LotteryDraw[] = JSON.parse(saved);
        if (parsed.length > 0) {
          // Merge and sort descending by drawId
          currentHistory = [...parsed, ...INITIAL_LOTTERY_HISTORY].sort((a, b) => b.drawId - a.drawId);
          setHistory(currentHistory);
          setHasCustomDraws(true);
        }
      } catch (e) {
        console.error("Error loading custom draws from localStorage:", e);
      }
    }

    // Trigger daily auto check in background if configured
    const autoCheckEnabled = localStorage.getItem("vietlott_auto_check_enabled") !== "false";
    if (autoCheckEnabled) {
      const lastCheckStr = localStorage.getItem("vietlott_last_auto_check_time");
      let shouldCheck = false;

      if (!lastCheckStr) {
        shouldCheck = true;
      } else {
        try {
          const lastCheckDate = new Date(lastCheckStr);
          const diffMs = new Date().getTime() - lastCheckDate.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);
          // Auto check if more than 4 hours have passed since last check
          if (diffHours >= 4) {
            shouldCheck = true;
          }
        } catch (e) {
          shouldCheck = true;
        }
      }

      if (shouldCheck) {
        setTimeout(() => {
          handleSilentAutoSync(currentHistory);
        }, 1500);
      }
    }
  }, []);

  const handleSilentAutoSync = async (baseHistory: LotteryDraw[]) => {
    try {
      const savedLogs = localStorage.getItem("vietlott_auto_check_logs");
      let logsList: string[] = [];
      if (savedLogs) {
        try {
          logsList = JSON.parse(savedLogs);
        } catch (e) {}
      }
      const runLog = `[${new Date().toLocaleDateString("vi-VN")} ${new Date().toLocaleTimeString("vi-VN")}] Khởi chạy quét kết quả tự động hàng ngày...`;
      logsList.unshift(runLog);
      localStorage.setItem("vietlott_auto_check_logs", JSON.stringify(logsList.slice(0, 15)));

      const response = await fetch("/api/sync-vietlott", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Mất kết nối máy chủ");
      }

      const data = await response.json();
      const syncedDraws: LotteryDraw[] = data.draws;
      if (!syncedDraws || !Array.isArray(syncedDraws) || syncedDraws.length === 0) {
        throw new Error("Không lấy được danh sách kỳ quay");
      }

      // Check which draws are new compared to current loaded history
      const existingIds = new Set(baseHistory.map((d) => d.drawId));
      const newDraws = syncedDraws.filter((d) => !existingIds.has(d.drawId));

      const nowStr = new Date().toLocaleString("vi-VN");
      localStorage.setItem("vietlott_last_auto_check_time", nowStr);

      const finishLog = `[${new Date().toLocaleDateString("vi-VN")} ${new Date().toLocaleTimeString("vi-VN")}] Hoàn thành kiểm tra: ${newDraws.length > 0 ? `Tìm thấy ${newDraws.length} kỳ quay mới!` : "Không có kỳ quay mới (Dữ liệu đã tối ưu nhất)."}`;
      logsList.unshift(finishLog);
      localStorage.setItem("vietlott_auto_check_logs", JSON.stringify(logsList.slice(0, 15)));

      // Need to dispatch an update event so other tabs/logs components refresh
      window.dispatchEvent(new Event("storage"));

      if (newDraws.length === 0) return;

      // Merge new draws into custom draws (avoid duplicates)
      const savedCustom = localStorage.getItem("vietlott_custom_draws");
      let customList: LotteryDraw[] = [];
      if (savedCustom) {
        try {
          customList = JSON.parse(savedCustom);
        } catch (e) {
          customList = [];
        }
      }

      const existingCustomIds = new Set(customList.map((d) => d.drawId));
      const addedCustomDraws = newDraws.filter((d) => !existingCustomIds.has(d.drawId));
      customList.push(...addedCustomDraws);
      localStorage.setItem("vietlott_custom_draws", JSON.stringify(customList));

      // Update state
      const merged = [...newDraws, ...baseHistory].sort((a, b) => b.drawId - a.drawId);
      setHistory(merged);
      setHasCustomDraws(true);

      // Trigger outstanding notification alert on UI!
      setNewDrawsAlert({
        drawId: newDraws[0].drawId,
        date: newDraws[0].date,
        count: newDraws.length,
      });

    } catch (err: any) {
      console.error("Silent auto sync failed:", err);
      const savedLogs = localStorage.getItem("vietlott_auto_check_logs");
      let logsList: string[] = [];
      if (savedLogs) {
        try {
          logsList = JSON.parse(savedLogs);
        } catch (e) {}
      }
      const errLog = `[${new Date().toLocaleDateString("vi-VN")} ${new Date().toLocaleTimeString("vi-VN")}] Lỗi quét tự động: ${err.message || "Không có kết nối"}`;
      logsList.unshift(errLog);
      localStorage.setItem("vietlott_auto_check_logs", JSON.stringify(logsList.slice(0, 15)));
    }
  };

  const handleSyncVietlott = async () => {
    setSyncLoading(true);
    setSyncMessage(null);
    try {
      const response = await fetch("/api/sync-vietlott", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không thể đồng bộ kết quả từ Vietlott.");
      }

      const syncedDraws: LotteryDraw[] = data.draws;
      if (!syncedDraws || !Array.isArray(syncedDraws) || syncedDraws.length === 0) {
        throw new Error("Dữ liệu nhận được trống hoặc không đúng cấu trúc.");
      }

      // Check which draws are new compared to current history
      const existingIds = new Set(history.map((d) => d.drawId));
      const newDraws = syncedDraws.filter((d) => !existingIds.has(d.drawId));

      if (newDraws.length === 0) {
        setSyncMessage({
          type: "success",
          text: data.isFallback 
            ? "Đồng bộ thành công qua Kênh Dự Phòng! Dữ liệu hiện tại đã khớp hoàn toàn với kết quả phân tích số học mới nhất."
            : "Dữ liệu hiện tại đã khớp hoàn toàn với kết quả mới nhất trên website Vietlott!",
          warning: data.warning,
        });
        return;
      }

      // Get existing custom draws
      const saved = localStorage.getItem("vietlott_custom_draws");
      let customList: LotteryDraw[] = [];
      if (saved) {
        try {
          customList = JSON.parse(saved);
        } catch (e) {
          customList = [];
        }
      }

      // Merge new draws into custom draws (avoid duplicates)
      const existingCustomIds = new Set(customList.map((d) => d.drawId));
      const addedCustomDraws = newDraws.filter((d) => !existingCustomIds.has(d.drawId));
      customList.push(...addedCustomDraws);

      localStorage.setItem("vietlott_custom_draws", JSON.stringify(customList));

      // Update state
      const merged = [...newDraws, ...history].sort((a, b) => b.drawId - a.drawId);
      setHistory(merged);
      setHasCustomDraws(true);

      const addedIdsStr = newDraws.map((d) => `#${d.drawId}`).join(", ");
      setSyncMessage({
        type: "success",
        text: data.isFallback
          ? `Đồng bộ thành công qua Kênh Dự Phòng Live! Tự động cập nhật ${newDraws.length} kỳ quay mới: ${addedIdsStr}.`
          : `Đồng bộ thành công từ Vietlott Live! Đã cập nhật ${newDraws.length} kỳ quay mới nhất: ${addedIdsStr}.`,
        warning: data.warning,
      });
    } catch (err: any) {
      console.error(err);
      setSyncMessage({
        type: "error",
        text: err.message || "Lỗi kết nối máy chủ hoặc sự cố mạng. Vui lòng thử lại sau.",
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const handleDismissSyncMessage = () => {
    setSyncMessage(null);
  };

  // Compute number and pair statistics dynamically on current history
  const numberStats = useMemo(() => calculateNumberStats(history), [history]);
  const pairStats = useMemo(() => calculatePairStats(history), [history]);

  // Handle adding a new draw
  const handleAddDraw = (newDraw: LotteryDraw) => {
    // Get existing custom draws
    const saved = localStorage.getItem("vietlott_custom_draws");
    let customList: LotteryDraw[] = [];
    if (saved) {
      try {
        customList = JSON.parse(saved);
      } catch (e) {
        customList = [];
      }
    }

    // Add new to custom list
    customList.push(newDraw);
    localStorage.setItem("vietlott_custom_draws", JSON.stringify(customList));

    // Update state
    const merged = [newDraw, ...history].sort((a, b) => b.drawId - a.drawId);
    setHistory(merged);
    setHasCustomDraws(true);
  };

  // Handle deleting a draw (works for both custom and static draws)
  const handleDeleteDraw = (drawId: number) => {
    // 1. Remove from local state
    const filteredState = history.filter((d) => d.drawId !== drawId);
    setHistory(filteredState);

    // 2. Remove from LocalStorage custom draws if it was a custom draw
    const saved = localStorage.getItem("vietlott_custom_draws");
    if (saved) {
      try {
        const customList: LotteryDraw[] = JSON.parse(saved);
        const filteredCustom = customList.filter((d) => d.drawId !== drawId);
        if (filteredCustom.length !== customList.length) {
          localStorage.setItem("vietlott_custom_draws", JSON.stringify(filteredCustom));
          if (filteredCustom.length === 0) {
            setHasCustomDraws(false);
          }
        }
      } catch (e) {
        console.error("Error updating custom draws during deletion:", e);
      }
    }
  };

  // Handle resetting custom draws
  const handleResetCustomDraws = () => {
    localStorage.removeItem("vietlott_custom_draws");
    setHistory(INITIAL_LOTTERY_HISTORY);
    setHasCustomDraws(false);
  };

  // Compute fallback static predictions for draw simulator
  const weightedPrediction = useMemo(() => predictWeightedFrequency(history, 0.6, 0.4, 6), [history]);
  const markovPrediction = useMemo(() => predictMarkovChain(history, 6), [history]);

  return (
    <div className="relative min-h-screen bg-[#060913] text-slate-100 antialiased font-sans overflow-x-hidden" id="app-root-container">
      {/* Decorative accent lines at the top */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 relative z-25"></div>

      {/* Floating alert if a new draw was auto-detected */}
      {newDrawsAlert && (
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-teal-950 border-b border-indigo-500/30 text-white text-xs px-4 py-3 shadow-[0_4px_25px_rgba(99,102,241,0.25)] flex justify-between items-center z-50 sticky top-0 backdrop-blur-md animate-fade-in" id="vietlott-new-draw-alert">
          <div className="flex items-center gap-3 max-w-7xl mx-auto w-full">
            <span className="bg-emerald-400 text-slate-950 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse shrink-0">
              <Sparkles className="h-3 w-3" />
              Có kỳ quay mới!
            </span>
            <p className="leading-relaxed text-slate-200">
              Hệ thống giám sát tự động vừa đồng bộ thành công <strong className="text-emerald-300 font-extrabold">{newDrawsAlert.count} kỳ quay mới nhất</strong> trực tiếp từ Vietlott Live! Kỳ mở thưởng gần đây nhất <strong className="text-white font-extrabold">#{newDrawsAlert.drawId} ({newDrawsAlert.date})</strong> đã được ghi nhận. Các mô hình phân tích AI, thống kê cặp số và chu kỳ lô gan đã tự động hiệu chỉnh tối ưu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewDrawsAlert(null)}
            className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer ml-4 shrink-0"
            title="Đóng thông báo"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      )}

      {/* Cyber-space Ambient Glowing Blur Pods */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-100px] w-[600px] h-[600px] bg-emerald-500/8 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute top-[35%] left-[25%] w-[500px] h-[400px] bg-purple-500/6 rounded-full blur-[130px] pointer-events-none"></div>

      {/* Main Layout Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Elegant Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass-panel p-6 rounded-3xl" id="app-header">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider flex items-center gap-1.5">
                <Activity className="h-3 w-3" />
                Dữ Liệu Số Học
              </span>
              <span className="text-slate-400 text-xs flex items-center gap-1.5">
                Cập nhật: Kỳ #{history[0]?.drawId} ({history[0]?.date})
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 animate-pulse">
                  LIVE SYNC
                </span>
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Phân Tích Số Học & Dự Đoán Vietlott Power 6/55
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Hệ thống trực quan hóa xác suất cặp số, chu kỳ lô gan, phân bổ chuẩn Gaussian và thuật toán dự đoán số học (Markov Chain & Trí tuệ nhân tạo Gemini) để hỗ trợ tìm kiếm bộ số may mắn tối ưu trong ngày.
            </p>
          </div>

          <div className="flex gap-2.5 bg-white/5 p-2 rounded-2xl border border-white/10 shrink-0 text-xs text-slate-300">
            <div className="flex items-center gap-1.5 font-semibold px-1">
              <Database className="h-4 w-4 text-emerald-400" />
              <span>{history.length} Kỳ Quay</span>
            </div>
            <span className="text-white/10">|</span>
            <div className="flex items-center gap-1.5 font-semibold px-1">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Toán học & AI</span>
            </div>
          </div>
        </header>

        {/* 1. Key Metrics Cards Row */}
        <section id="metrics-section" className="space-y-3">
          <h2 className="text-xs font-extrabold text-slate-300 uppercase tracking-widest flex items-center gap-2 ml-1">
            <BarChart4 className="h-4 w-4 text-emerald-400" />
            Các chỉ số quan trọng hôm nay
          </h2>
          <OverviewStats numberStats={numberStats} pairStats={pairStats} />
        </section>

        {/* 2. Side-by-side: Prediction Engine and Simulator (Interactive Core) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="interactive-analytics-section">
          {/* Predictive Engine Column (7 Cols) */}
          <div className="lg:col-span-7">
            <PredictionEngine history={history} numberStats={numberStats} pairStats={pairStats} />
          </div>

          {/* Draw Simulator Column (5 Cols) */}
          <div className="lg:col-span-5">
            <Simulator weightedPrediction={weightedPrediction} markovPrediction={markovPrediction} />
          </div>
        </section>

        {/* 3. In-depth Analytical Tabs (Charts, Heuristics, Bell Curves) */}
        <section id="deep-analysis-section">
          <AnalysisTabs numberStats={numberStats} pairStats={pairStats} history={history} />
        </section>

        {/* 3.5. Prize Structure & Payout Regulations (Live Jackpot & Tax Tool) */}
        <section id="prize-regulations-section" className="space-y-3">
          <h2 className="text-xs font-extrabold text-slate-300 uppercase tracking-widest flex items-center gap-2 ml-1">
            <Award className="h-4 w-4 text-emerald-400" />
            Cơ Cấu Giải Thưởng &amp; Điều Kiện Lĩnh Thưởng
          </h2>
          <PrizeRegulations />
        </section>

        {/* Auto Sync & Daily Scheduler Hub */}
        <section id="auto-scheduler-section">
          <AutoScheduler
            onSync={handleSyncVietlott}
            isLoading={syncLoading}
            historyLastDrawId={history[0]?.drawId}
          />
        </section>

        {/* 4. Complete Draw History (Paginated, Searchable with Addition/Deletion Form) */}
        <section id="history-section">
          <HistoryList
            history={history}
            onAddDraw={handleAddDraw}
            onResetCustomDraws={handleResetCustomDraws}
            onDeleteDraw={handleDeleteDraw}
            hasCustomDraws={hasCustomDraws}
            onSyncVietlott={handleSyncVietlott}
            syncLoading={syncLoading}
            syncMessage={syncMessage}
            onDismissSyncMessage={handleDismissSyncMessage}
          />
        </section>

        {/* Footer info about scientific approach */}
        <footer className="glass-panel rounded-3xl p-6 text-center text-xs text-slate-400 space-y-3.5" id="app-footer">
          <div className="flex justify-center gap-4 text-slate-400">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-emerald-400" />
              <span>Xác Suất Hợp Nhất</span>
            </div>
            <span className="text-white/10">•</span>
            <div className="flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-emerald-400" />
              <span>Phân Phối Gauss</span>
            </div>
            <span className="text-white/10">•</span>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Trực Quan Hóa Thực Tế</span>
            </div>
          </div>
          <p className="max-w-3xl mx-auto leading-relaxed text-slate-400/80">
            *Lưu ý: Ứng dụng này hoàn toàn phục vụ mục đích học tập nghiên cứu xác suất thống kê số học và mang tính giải trí trực quan. Kết quả quay giả lập dựa trên thuật toán ngẫu nhiên đồng phân bố và không có bất kỳ giá trị quy đổi giải thưởng thật nào. Chúc bạn may mắn và có những nghiên cứu số học bổ ích!
          </p>
        </footer>

      </div>
    </div>
  );
}
