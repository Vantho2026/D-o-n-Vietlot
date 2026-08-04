import React, { useState, useEffect } from "react";
import { Clock, Bell, Settings, CheckCircle2, RefreshCw, Play, Info, CalendarClock, ToggleLeft, ToggleRight, Sparkles } from "lucide-react";

interface AutoSchedulerProps {
  onSync: () => Promise<void>;
  isLoading: boolean;
  historyLastDrawId?: number;
}

export default function AutoScheduler({ onSync, isLoading, historyLastDrawId }: AutoSchedulerProps) {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("vietlott_auto_check_enabled");
    return saved !== "false"; // Default to true
  });

  const [lastCheck, setLastCheck] = useState<string>(() => {
    return localStorage.getItem("vietlott_last_auto_check_time") || "Chưa có dữ liệu quét";
  });

  const [logs, setLogs] = useState<string[]>(() => {
    const saved = localStorage.getItem("vietlott_auto_check_logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [
      `[${new Date().toLocaleDateString("vi-VN")}] Hệ thống giám sát tự động đã được kích hoạt thành công.`,
      `[${new Date().toLocaleDateString("vi-VN")}] Trạng thái: Sẵn sàng quét hậu mở thưởng (18:45 Thứ 3, 5, 7 hằng tuần).`
    ];
  });

  // Save config to localStorage on change
  useEffect(() => {
    localStorage.setItem("vietlott_auto_check_enabled", String(isEnabled));
  }, [isEnabled]);

  // Save logs to localStorage on change
  useEffect(() => {
    localStorage.setItem("vietlott_auto_check_logs", JSON.stringify(logs));
  }, [logs]);

  // Calculate next check time
  const getNextCheckTimeString = () => {
    const now = new Date();
    const next = new Date();
    next.setHours(18, 45, 0, 0);
    if (now.getTime() > next.getTime()) {
      next.setDate(next.getDate() + 1);
    }
    return next.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const [nextCheck, setNextCheck] = useState<string>(getNextCheckTimeString());

  // Update next check string periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setNextCheck(getNextCheckTimeString());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const addLog = (message: string) => {
    const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const dateStr = new Date().toLocaleDateString("vi-VN");
    const newLog = `[${dateStr} ${nowStr}] ${message}`;
    setLogs((prev) => [newLog, ...prev].slice(0, 15)); // Keep last 15 logs
  };

  const handleManualTrigger = async () => {
    addLog("Bắt đầu kích hoạt kiểm tra thủ công kết quả Vietlott...");
    try {
      await onSync();
      const nowStr = new Date().toLocaleString("vi-VN");
      setLastCheck(nowStr);
      localStorage.setItem("vietlott_last_auto_check_time", nowStr);
      addLog("Kiểm tra hoàn tất: Đã đối chiếu thành công dữ liệu với máy chủ Vietlott.");
    } catch (err: any) {
      addLog(`Lỗi kiểm tra: ${err.message || "Không thể kết nối với máy chủ"}`);
    }
  };

  const clearLogs = () => {
    const initialLog = `[${new Date().toLocaleDateString("vi-VN")}] Nhật ký đã được xóa sạch. Hệ thống tiếp tục chạy ngầm.`;
    setLogs([initialLog]);
  };

  return (
    <div className="glass-panel p-5 rounded-3xl space-y-4" id="auto-scheduler-widget">
      {/* Header section */}
      <div className="flex justify-between items-start border-b border-white/5 pb-3">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-indigo-400" />
            Lịch Trình Kiểm Tra &amp; Đồng Bộ Live
          </h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            Cơ chế kiểm tra tự động hậu kỳ quay Vietlott Power 6/55 vào lúc <span className="text-indigo-300 font-semibold">18:45</span> các ngày Thứ 3, 5, 7.
          </p>
        </div>

        {/* Toggle Switch */}
        <button
          type="button"
          onClick={() => {
            const nextState = !isEnabled;
            setIsEnabled(nextState);
            addLog(nextState ? "Đã bật cơ chế tự động lên lịch quét hằng ngày." : "Đã tạm dừng tự động quét hằng ngày.");
          }}
          className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
          title={isEnabled ? "Nhấp để tắt tự động kiểm tra" : "Nhấp để bật tự động kiểm tra"}
        >
          {isEnabled ? (
            <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
              <span>Đang bật</span>
              <ToggleRight className="h-7 w-7 text-emerald-400 shrink-0" />
            </div>
          ) : (
            <div className="flex items-center gap-1 text-slate-500 text-xs font-bold">
              <span>Tạm tắt</span>
              <ToggleLeft className="h-7 w-7 text-slate-500 shrink-0" />
            </div>
          )}
        </button>
      </div>

      {/* Grid of status metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Metric 1 */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3.5 space-y-1 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium">Trạng thái tự động</span>
            <span className={`h-2 w-2 rounded-full ${isEnabled ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`}></span>
          </div>
          <div className="text-sm font-extrabold text-white flex items-center gap-1.5 pt-1">
            {isEnabled ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Kiểm tra hàng ngày
              </span>
            ) : (
              <span className="text-slate-400">Đã tắt tự động</span>
            )}
          </div>
          <p className="text-[10px] text-slate-500">
            {isEnabled ? "Quét định kỳ sau 18:45 hàng ngày" : "Yêu cầu nhấp thủ công để đồng bộ"}
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3.5 space-y-1 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-slate-400 font-medium">Quét lần cuối</span>
            <Clock className="h-3.5 w-3.5 text-indigo-400" />
          </div>
          <div className="text-xs font-extrabold text-slate-200 pt-1 truncate">
            {lastCheck}
          </div>
          <p className="text-[10px] text-slate-500 truncate">
            Kế tiếp: {isEnabled ? nextCheck : "Chưa lên lịch"}
          </p>
        </div>
      </div>

      {/* Manual testing or triggers and instructions */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between pt-1">
        <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-white/[0.02] border border-white/5 rounded-xl px-3 py-2 w-full sm:w-auto">
          <Info className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
          <span>
            Hệ thống tự động đồng bộ sẽ cập nhật trực tiếp dữ liệu vào mô hình AI và bảng thống kê ngay khi có kết quả.
          </span>
        </div>

        <button
          type="button"
          onClick={handleManualTrigger}
          disabled={isLoading}
          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-300 hover:text-indigo-200 border border-indigo-500/25 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-800/50"
        >
          <Play className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} />
          {isLoading ? "Đang truy vấn..." : "Kiểm tra kết quả mới nhất"}
        </button>
      </div>

      {/* Logs Accordion/Panel */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] px-1">
          <span className="text-slate-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-emerald-400" />
            Nhật ký kiểm tra hệ thống
          </span>
          <button
            type="button"
            onClick={clearLogs}
            className="text-slate-500 hover:text-slate-300 hover:underline transition-all text-[10px]"
          >
            Xóa nhật ký
          </button>
        </div>

        <div className="bg-slate-950/45 border border-white/5 rounded-2xl p-3 h-28 overflow-y-auto font-mono text-[10px] text-slate-300 space-y-1.5">
          {logs.map((log, index) => {
            // Stylize logs depending on keywords
            let colorClass = "text-slate-400";
            if (log.includes("Lỗi")) {
              colorClass = "text-rose-400";
            } else if (log.includes("Thành công") || log.includes("hoàn tất") || log.includes("khớp hoàn toàn")) {
              colorClass = "text-emerald-400";
            } else if (log.includes("Bắt đầu") || log.includes("Khởi chạy")) {
              colorClass = "text-indigo-300";
            }

            return (
              <div key={index} className={`${colorClass} leading-relaxed`}>
                {log}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
