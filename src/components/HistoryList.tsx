import React, { useState, useMemo } from "react";
import { LotteryDraw } from "../types";
import { Search, Calendar, Plus, Save, RotateCcw, AlertCircle, Trash2, RefreshCw } from "lucide-react";

interface HistoryListProps {
  history: LotteryDraw[];
  onAddDraw: (draw: LotteryDraw) => void;
  onResetCustomDraws: () => void;
  onDeleteDraw: (drawId: number) => void;
  hasCustomDraws: boolean;
  onSyncVietlott: () => Promise<void>;
  syncLoading: boolean;
  syncMessage: { type: "success" | "error"; text: string; warning?: string } | null;
  onDismissSyncMessage: () => void;
}

export default function HistoryList({
  history,
  onAddDraw,
  onResetCustomDraws,
  onDeleteDraw,
  hasCustomDraws,
  onSyncVietlott,
  syncLoading,
  syncMessage,
  onDismissSyncMessage,
}: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  // Form states for new draw
  const [newDrawId, setNewDrawId] = useState<string>("");
  const [newDate, setNewDate] = useState<string>("");
  const [newNumbers, setNewNumbers] = useState<string[]>(["", "", "", "", "", ""]);
  const [newBonus, setNewBonus] = useState<string>("");
  const [formError, setFormError] = useState<string>("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Search filter logic
  const filteredHistory = useMemo(() => {
    setCurrentPage(1); // Reset page on search
    if (!searchTerm) return history;
    
    const termClean = searchTerm.trim().toLowerCase();
    
    return history.filter((draw) => {
      // Search by Draw ID
      if (draw.drawId.toString().includes(termClean)) return true;
      // Search by Date
      if (draw.date.includes(termClean)) return true;
      
      // Search by specific number (e.g. "09" or "9")
      const searchNum = parseInt(termClean);
      if (!isNaN(searchNum)) {
        if (draw.numbers.includes(searchNum) || draw.bonus === searchNum) return true;
      }

      // Search by comma-separated pair (e.g., "09, 17" or "9,17")
      if (termClean.includes(",") || termClean.includes(" ") || termClean.includes("-")) {
        const parts = termClean
          .split(/[\s,\-]+/)
          .map((p) => parseInt(p))
          .filter((n) => !isNaN(n));
        
        if (parts.length >= 2) {
          return parts.every((num) => draw.numbers.includes(num));
        }
      }

      return false;
    });
  }, [history, searchTerm]);

  // Paginated data
  const paginatedHistory = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredHistory.slice(start, start + itemsPerPage);
  }, [filteredHistory, currentPage]);

  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage) || 1;

  // Form submission handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // Validation
    const drawId = parseInt(newDrawId);
    if (isNaN(drawId) || drawId <= 0) {
      setFormError("Kỳ quay phải là số nguyên dương hợp lệ.");
      return;
    }

    if (history.some((d) => d.drawId === drawId)) {
      setFormError(`Kỳ quay #${drawId} đã tồn tại trong lịch sử.`);
      return;
    }

    if (!newDate.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
      setFormError("Ngày tháng phải đúng định dạng DD/MM/YYYY (Ví dụ: 14/07/2026).");
      return;
    }

    const numbers = newNumbers
      .map((n) => parseInt(n))
      .filter((n) => !isNaN(n))
      .sort((a, b) => a - b);

    if (numbers.length !== 6) {
      setFormError("Vui lòng nhập đầy đủ 6 số chính.");
      return;
    }

    if (numbers.some((n) => n < 1 || n > 55)) {
      setFormError("Các số chính phải nằm trong khoảng từ 01 đến 55.");
      return;
    }

    // Check unique numbers
    const uniqueNums = new Set(numbers);
    if (uniqueNums.size !== 6) {
      setFormError("Các số chính không được trùng lặp nhau.");
      return;
    }

    const bonus = parseInt(newBonus);
    if (isNaN(bonus) || bonus < 1 || bonus > 55) {
      setFormError("Số phụ (Bonus) phải nằm trong khoảng từ 01 đến 55.");
      return;
    }

    if (numbers.includes(bonus)) {
      setFormError("Số phụ không được trùng khớp với các số chính đã chọn.");
      return;
    }

    // Success - add draw
    const newDraw: LotteryDraw = {
      date: newDate,
      drawId,
      numbers,
      bonus,
    };

    onAddDraw(newDraw);

    // Reset fields
    setNewDrawId("");
    setNewDate("");
    setNewNumbers(["", "", "", "", "", ""]);
    setNewBonus("");
    setShowAddForm(false);
  };

  const handleNumChange = (val: string, index: number) => {
    const updated = [...newNumbers];
    updated[index] = val;
    setNewNumbers(updated);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-4" id="history-list-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white">Lịch Sử Kết Quả Giải Thưởng</h3>
          <p className="text-sm text-slate-400">Xem, tìm kiếm, tra cứu cặp số xuất hiện hoặc thêm kết quả mới để cập nhật mô hình thống kê.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSyncVietlott}
            disabled={syncLoading}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_15px_rgba(99,102,241,0.25)] border border-white/10 disabled:bg-indigo-400/20 disabled:text-indigo-300/40"
            title="Tự động lấy kết quả mới nhất trực tiếp từ Vietlott qua AI"
          >
            <RefreshCw className={`h-4 w-4 ${syncLoading ? "animate-spin" : ""}`} />
            {syncLoading ? "Đang đồng bộ..." : "Đồng bộ Vietlott Live"}
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow-[0_0_15px_rgba(16,185,129,0.25)] border border-white/10"
          >
            <Plus className="h-4 w-4" />
            Thêm Kỳ Quay
          </button>
          
          {hasCustomDraws && (
            <button
              type="button"
              onClick={onResetCustomDraws}
              className="px-3.5 py-2.5 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 font-bold text-xs flex items-center gap-1 cursor-pointer transition-all"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Dữ Liệu
            </button>
          )}
        </div>
      </div>

      {/* Sync Status Feedback Notification */}
      {syncMessage && (
        <div className={`p-4 rounded-xl text-xs flex flex-col gap-2 border ${
          syncMessage.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
            : "bg-rose-500/10 border-rose-500/20 text-rose-300"
        } animate-fade-in`}>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{syncMessage.text}</span>
            </div>
            <button 
              type="button" 
              onClick={onDismissSyncMessage} 
              className="text-[10px] underline hover:text-white cursor-pointer ml-4 shrink-0 font-bold"
            >
              Đóng
            </button>
          </div>
          {syncMessage.warning && (
            <div className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5 leading-relaxed">
              <strong>Lưu ý:</strong> {syncMessage.warning}
            </div>
          )}
        </div>
      )}

      {/* Add New Draw Form Modal style inline */}
      {showAddForm && (
        <form onSubmit={handleFormSubmit} className="bg-white/[0.01] border border-white/5 p-5 rounded-2xl space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="h-4 w-4" />
              Thêm Kỳ Quay Vietlott Mới
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-slate-400 hover:text-white cursor-pointer">
              Đóng
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Số Kỳ Quay (Kỳ):</label>
              <input
                type="number"
                placeholder="Ví dụ: 1371"
                required
                value={newDrawId}
                onChange={(e) => setNewDrawId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-white/5 text-sm focus:outline-none focus:border-emerald-500 bg-white/[0.02] text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Ngày Quay (DD/MM/YYYY):</label>
              <input
                type="text"
                placeholder="Ví dụ: 14/07/2026"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-white/5 text-sm focus:outline-none focus:border-emerald-500 bg-white/[0.02] text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">Dãy 6 Số Chính (Từ 01 đến 55):</label>
            <div className="flex gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <input
                  key={idx}
                  type="number"
                  min="1"
                  max="55"
                  placeholder="--"
                  required
                  value={newNumbers[idx]}
                  onChange={(e) => handleNumChange(e.target.value, idx)}
                  className="w-full text-center px-1.5 py-2 rounded-xl border border-white/5 text-sm font-black focus:outline-none focus:border-emerald-500 bg-white/[0.02] text-white"
                />
              ))}
            </div>
          </div>

          <div className="space-y-1 w-24">
            <label className="text-xs font-bold text-slate-300">Số Phụ (Bonus):</label>
            <input
              type="number"
              min="1"
              max="55"
              placeholder="--"
              required
              value={newBonus}
              onChange={(e) => setNewBonus(e.target.value)}
              className="w-full text-center px-2 py-2 rounded-xl border border-white/5 text-sm font-black focus:outline-none focus:border-amber-500 bg-white/[0.02] text-white"
            />
          </div>

          {formError && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-xl text-xs text-rose-300 flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-rose-400" />
              {formError}
            </div>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow-[0_0_12px_rgba(16,185,129,0.2)] border border-white/10"
          >
            <Save className="h-4 w-4" />
            Lưu Kết Quả
          </button>
        </form>
      )}

      {/* Tra cứu và tìm kiếm */}
      <div className="relative">
        <input
          type="text"
          placeholder="Tra cứu: Nhập Kỳ quay, Ngày quay, Số đơn (VD: 09) hoặc Cặp số (VD: 09, 17)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/5 text-sm focus:outline-none focus:border-emerald-500 bg-white/[0.02] text-white placeholder:text-slate-500"
        />
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
      </div>

      {/* History table list */}
      <div className="border border-white/5 rounded-2xl overflow-hidden overflow-x-auto" id="history-table-wrapper">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-white/[0.02] text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-white/5">
            <tr>
              <th className="px-4 py-3">Kỳ quay</th>
              <th className="px-4 py-3">Ngày quay</th>
              <th className="px-4 py-3">Bộ số trúng giải (01 - 55)</th>
              <th className="px-4 py-3 text-center">Bonus</th>
              <th className="px-4 py-3 text-center">Tổng số</th>
              <th className="px-4 py-3 text-center">Tác vụ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginatedHistory.map((draw) => {
              const sum = draw.numbers.reduce((acc, n) => acc + n, 0);
              return (
                <tr key={draw.drawId} className="hover:bg-white/[0.01] transition-all">
                  <td className="px-4 py-3 font-bold text-white">#{draw.drawId}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {draw.date}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {draw.numbers.map((num) => (
                        <span
                          key={num}
                          className="h-7 w-7 rounded-full bg-white/10 text-white text-xs font-bold flex items-center justify-center border border-white/10 shadow-sm"
                        >
                          {num.toString().padStart(2, "0")}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="h-7 w-7 rounded-full bg-amber-500 text-white text-xs font-bold inline-flex items-center justify-center border border-white/20 shadow-[0_0_10px_rgba(245,158,11,0.3)]">
                      {draw.bonus.toString().padStart(2, "0")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-300 text-xs">
                    {sum}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => {
                        if (confirm(`Bạn có chắc chắn muốn xoá kỳ quay #${draw.drawId}?`)) {
                          onDeleteDraw(draw.drawId);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                      title="Xoá kỳ quay"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {paginatedHistory.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  Không tìm thấy kỳ quay thưởng nào khớp với nội dung tìm kiếm.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-400">
            Hiển thị {Math.min(filteredHistory.length, (currentPage - 1) * itemsPerPage + 1)}-
            {Math.min(filteredHistory.length, currentPage * itemsPerPage)} trên {filteredHistory.length} kỳ quay
          </span>
          
          <div className="flex gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="px-3 py-1.5 rounded-xl border border-white/5 text-xs font-bold text-slate-300 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-all"
            >
              Trước
            </button>
            <span className="px-3 py-1.5 text-xs font-bold text-slate-300 self-center">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              className="px-3 py-1.5 rounded-xl border border-white/5 text-xs font-bold text-slate-300 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-all"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
