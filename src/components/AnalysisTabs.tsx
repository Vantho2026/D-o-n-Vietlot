import React, { useState, useMemo } from "react";
import { NumberStats, PairStats, LotteryDraw } from "../types";
import { calculateHeadTailStats, calculateSumStats } from "../utils/statistics";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Search, Info, Award, Hash, Zap } from "lucide-react";

interface AnalysisTabsProps {
  numberStats: NumberStats[];
  pairStats: PairStats[];
  history: LotteryDraw[];
}

export default function AnalysisTabs({ numberStats, pairStats, history }: AnalysisTabsProps) {
  const [activeTab, setActiveTab] = useState<"numbers" | "pairs" | "lags" | "headtail" | "sums">("numbers");
  
  // Pair search filter
  const [searchNum, setSearchNum] = useState<string>("");

  // Sum statistics
  const sumStats = useMemo(() => calculateSumStats(history), [history]);

  // Head/Tail statistics
  const headTailStats = useMemo(() => calculateHeadTailStats(history), [history]);

  // Handle pair filtering based on search query
  const filteredPairs = useMemo(() => {
    if (!searchNum) return pairStats.slice(0, 30);
    const searchVal = parseInt(searchNum);
    if (isNaN(searchVal)) return pairStats.slice(0, 30);
    
    return pairStats
      .filter((p) => p.num1 === searchVal || p.num2 === searchVal)
      .slice(0, 30);
  }, [pairStats, searchNum]);

  // Color logic for lags (gan) with dark glassmorphic styling
  const getLagColorClass = (lag: number) => {
    if (lag === 0) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 font-bold shadow-[0_0_12px_rgba(16,185,129,0.1)]";
    if (lag < 4) return "bg-emerald-500/5 text-emerald-300/80 border-emerald-500/15";
    if (lag < 10) return "bg-white/5 text-slate-300 border-white/10";
    if (lag < 15) return "bg-amber-500/10 text-amber-300 border-amber-500/20";
    return "bg-rose-500/15 text-rose-400 border-rose-500/25 font-black shadow-[0_0_12px_rgba(244,63,94,0.15)]";
  };

  // Recharts custom tooltips with premium frosted glass background
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3 border-white/10 shadow-xl text-sm rounded-xl">
          <p className="font-extrabold text-white mb-1">{`Số ${label}`}</p>
          <p className="text-emerald-400 font-bold">{`Tần suất: ${payload[0].value} lần`}</p>
          <p className="text-slate-400 text-xs">{`Tỷ lệ: ${payload[0].payload.percentage}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel rounded-3xl p-6" id="analysis-tabs-container">
      {/* Navigation Tabs */}
      <div className="flex border-b border-white/5 overflow-x-auto gap-2 pb-px mb-6 scrollbar-none" id="analysis-tab-nav">
        <button
          onClick={() => setActiveTab("numbers")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-300 whitespace-nowrap ${
            activeTab === "numbers"
              ? "border-emerald-400 text-emerald-400 text-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
              : "border-transparent text-slate-400 hover:text-white hover:border-white/10"
          }`}
        >
          Tần Suất Số Đơn
        </button>
        <button
          onClick={() => setActiveTab("pairs")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-300 whitespace-nowrap ${
            activeTab === "pairs"
              ? "border-emerald-400 text-emerald-400 text-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
              : "border-transparent text-slate-400 hover:text-white hover:border-white/10"
          }`}
        >
          Tần Suất Cặp Số Đi Cùng
        </button>
        <button
          onClick={() => setActiveTab("lags")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-300 whitespace-nowrap ${
            activeTab === "lags"
              ? "border-emerald-400 text-emerald-400 text-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
              : "border-transparent text-slate-400 hover:text-white hover:border-white/10"
          }`}
        >
          Thống Kê Lô Gan
        </button>
        <button
          onClick={() => setActiveTab("headtail")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-300 whitespace-nowrap ${
            activeTab === "headtail"
              ? "border-emerald-400 text-emerald-400 text-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
              : "border-transparent text-slate-400 hover:text-white hover:border-white/10"
          }`}
        >
          Thống Kê Đầu - Đuôi
        </button>
        <button
          onClick={() => setActiveTab("sums")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-300 whitespace-nowrap ${
            activeTab === "sums"
              ? "border-emerald-400 text-emerald-400 text-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
              : "border-transparent text-slate-400 hover:text-white hover:border-white/10"
          }`}
        >
          Thống Kê Tổng Số Học
        </button>
      </div>

      {/* Tab 1: Number Frequency */}
      {activeTab === "numbers" && (
        <div id="tab-numbers-content" className="space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Tần suất xuất hiện của các con số</h3>
              <p className="text-sm text-slate-400">Thống kê số lần xuất hiện của các số từ 01 đến 55 trong toàn bộ kỳ quay lịch sử.</p>
            </div>
            <div className="flex gap-2 text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/5 px-2.5 py-1.5 rounded-xl self-start text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400"></span> Cao
              </span>
              <span className="flex items-center gap-1.5 ml-2">
                <span className="h-2 w-2 rounded-full bg-slate-500"></span> Trung bình
              </span>
              <span className="flex items-center gap-1.5 ml-2">
                <span className="h-2 w-2 rounded-full bg-amber-400"></span> Thấp
              </span>
            </div>
          </div>

          <div className="h-80 w-full bg-white/[0.02] p-4 rounded-2xl border border-white/5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={numberStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="number" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="frequency" radius={[3, 3, 0, 0]}>
                  {numberStats.map((entry, index) => {
                    const max = Math.max(...numberStats.map(s => s.frequency));
                    const min = Math.min(...numberStats.map(s => s.frequency));
                    const range = max - min || 1;
                    const val = (entry.frequency - min) / range;
                    let color = "#475569"; // Middle slate
                    if (val > 0.75) color = "#34d399"; // Bright emerald
                    else if (val < 0.25) color = "#fbbf24"; // Bright amber
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2 pt-2">
            {numberStats
              .sort((a, b) => b.frequency - a.frequency)
              .map((stat, idx) => (
                <div
                  key={stat.number}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:border-emerald-500/20 hover:bg-emerald-500/[0.03] transition-all text-center"
                >
                  <div className="text-[10px] text-slate-500 font-bold mb-1.5">Top {idx + 1}</div>
                  <div className="h-8 w-8 rounded-full bg-white/10 text-white flex items-center justify-center text-sm font-black mb-1.5 border border-white/5">
                    {stat.number.toString().padStart(2, "0")}
                  </div>
                  <div className="text-xs font-black text-emerald-400">{stat.frequency} lần</div>
                  <div className="text-[10px] text-slate-500">{stat.percentage}%</div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab 2: Pair Frequency */}
      {activeTab === "pairs" && (
        <div id="tab-pairs-content" className="space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Các cặp số thường đi cùng nhau (Song thủ song hành)</h3>
              <p className="text-sm text-slate-400">Phân tích tần suất các cặp số (num1, num2) được bốc cùng một lúc trong một kỳ quay thưởng.</p>
            </div>
            
            {/* Quick search input */}
            <div className="relative w-full md:w-64">
              <input
                type="number"
                min="1"
                max="55"
                placeholder="Tra cứu theo số (01-55)..."
                value={searchNum}
                onChange={(e) => setSearchNum(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none glass-input"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {searchNum && (
            <div className="bg-emerald-500/10 text-emerald-300 text-xs py-2 px-3 rounded-xl flex items-center gap-2 border border-emerald-500/20">
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
              <span>Đang lọc các cặp số có chứa con số <strong>{searchNum.padStart(2, "0")}</strong>. Tổng số kết quả phù hợp: {filteredPairs.length}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredPairs.map((pair, index) => (
              <div
                key={`${pair.num1}-${pair.num2}`}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-white/5 bg-white/[0.01] hover:border-emerald-500/20 hover:bg-emerald-500/[0.03] transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-500 font-extrabold w-5">#{index + 1}</span>
                  <div className="flex gap-1.5">
                    <span className="h-8 w-8 rounded-full bg-white/10 text-white flex items-center justify-center text-xs font-black shadow-xs border border-white/5">
                      {pair.num1.toString().padStart(2, "0")}
                    </span>
                    <span className="h-8 w-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                      {pair.num2.toString().padStart(2, "0")}
                    </span>
                  </div>
                  <div className="ml-1">
                    <div className="text-[10px] text-slate-400 font-bold">Xuất hiện cùng nhau</div>
                    <div className="text-[10px] text-slate-500">Lần cuối: {pair.lastDate || "N/A"}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-white block">{pair.frequency} lần</span>
                  <span className="text-[10px] text-slate-500 block">{pair.percentage}% tổng giải</span>
                </div>
              </div>
            ))}
          </div>

          {filteredPairs.length === 0 && (
            <div className="text-center py-10 text-slate-500">
              Không tìm thấy dữ liệu cặp số nào khớp với từ khoá tìm kiếm của bạn.
            </div>
          )}

          <div className="flex gap-2.5 p-4 bg-white/[0.02] rounded-2xl border border-white/5 text-xs text-slate-400">
            <Info className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Quy luật liên kết cặp:</strong> Theo toán học số học, việc một cặp số liên tục xuất hiện cùng nhau cho thấy có một mối tương quan phân bổ ngẫu nhiên có trọng số (hoặc nhịp điệu quay thưởng). Trong mô hình dự đoán, các cặp số có tần suất xuất hiện cao (&gt;= 3 lần) được đề xuất làm cặp số song thủ để tối ưu hoá khả năng trúng.
            </span>
          </div>
        </div>
      )}

      {/* Tab 3: Lô Gan (Lag) Analysis */}
      {activeTab === "lags" && (
        <div id="tab-lags-content" className="space-y-6 animate-fade-in">
          <div>
            <h3 className="text-lg font-bold text-white">Bảng theo dõi chu kỳ Lô Gan (Thời gian chưa xuất hiện)</h3>
            <p className="text-sm text-slate-400">Cho biết số kỳ quay thưởng liên tục trôi qua mà con số đó chưa xuất hiện trở lại. Con số gan cao mang xác suất bùng nổ lớn.</p>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-11 gap-2.5">
            {numberStats.map((stat) => (
              <div
                key={stat.number}
                className={`flex flex-col items-center justify-between p-2.5 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 ${getLagColorClass(stat.lag)}`}
              >
                <div className="h-7 w-7 rounded-full bg-white/10 text-white flex items-center justify-center text-xs font-black mb-1 border border-white/10">
                  {stat.number.toString().padStart(2, "0")}
                </div>
                <div className="text-[9px] uppercase tracking-wider opacity-75">Chưa ra</div>
                <div className="text-xs font-black tracking-tight">{stat.lag} kỳ</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div className="border border-rose-500/15 bg-rose-500/[0.02] p-4 rounded-2xl">
              <h4 className="text-xs font-extrabold text-rose-400 uppercase tracking-wider mb-3">Top 5 Số "Gan Lì" Nhất (Cực Đại)</h4>
              <div className="space-y-2">
                {[...numberStats]
                  .sort((a, b) => b.lag - a.lag)
                  .slice(0, 5)
                  .map((stat) => (
                    <div key={stat.number} className="flex items-center justify-between bg-white/[0.02] px-3 py-2 rounded-xl border border-white/5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-rose-500 text-white flex items-center justify-center font-black text-[10px] shadow-sm">
                          {stat.number.toString().padStart(2, "0")}
                        </span>
                        <span className="text-slate-300 font-medium">Lần ra cuối: Kỳ #{stat.lastAppearance || "N/A"}</span>
                      </div>
                      <span className="font-extrabold text-rose-400">{stat.lag} kỳ liên tiếp chưa về</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="border border-emerald-500/15 bg-emerald-500/[0.02] p-4 rounded-2xl">
              <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider mb-3">Top 5 Số Vừa Xuất Hiện Gần Đây</h4>
              <div className="space-y-2">
                {[...numberStats]
                  .sort((a, b) => a.lag - b.lag)
                  .slice(0, 5)
                  .map((stat) => (
                    <div key={stat.number} className="flex items-center justify-between bg-white/[0.02] px-3 py-2 rounded-xl border border-white/5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-[10px] shadow-sm">
                          {stat.number.toString().padStart(2, "0")}
                        </span>
                        <span className="text-slate-300 font-medium">Vừa xuất hiện: Kỳ #{stat.lastAppearance}</span>
                      </div>
                      <span className="font-extrabold text-emerald-400">Chưa ra {stat.lag} kỳ</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Head/Tail */}
      {activeTab === "headtail" && (
        <div id="tab-headtail-content" className="space-y-6 animate-fade-in">
          <div>
            <h3 className="text-lg font-bold text-white">Thống kê Phân bổ Đầu - Đuôi của bộ số</h3>
            <p className="text-sm text-slate-400">Giúp nhận diện xu hướng bộ số đang lệch về khoảng số nào. Phân bổ cân bằng là yếu tố quyết định thắng lợi.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Heads */}
            <div className="bg-white/[0.02] p-5 border border-white/5 rounded-2xl space-y-4">
              <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2.5">
                <Hash className="h-4 w-4 text-emerald-400" />
                Thống kê Đầu số (0 - 5)
              </h4>
              <div className="space-y-3.5 pt-1">
                {headTailStats.heads.map((head) => (
                  <div key={head.value} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-300">{head.label}x (Số {head.value}0 - {head.value}9)</span>
                      <span className="text-emerald-400 font-bold">{head.count} lần ({head.percentage}%)</span>
                    </div>
                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                        style={{ width: `${head.percentage * 3.5}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tails */}
            <div className="bg-white/[0.02] p-5 border border-white/5 rounded-2xl space-y-4">
              <h4 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2.5">
                <Hash className="h-4 w-4 text-emerald-400" />
                Thống kê Đuôi số (0 - 9)
              </h4>
              <div className="space-y-2">
                {headTailStats.tails.map((tail) => (
                  <div key={tail.value} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-300">{tail.label} (đuôi số kết thúc bằng {tail.value})</span>
                      <span className="text-indigo-400 font-bold">{tail.count} lần ({tail.percentage}%)</span>
                    </div>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full shadow-[0_0_8px_rgba(99,102,241,0.4)]"
                        style={{ width: `${tail.percentage * 5}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Sums Distribution */}
      {activeTab === "sums" && (
        <div id="tab-sums-content" className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-500/[0.04] border border-emerald-500/15 rounded-2xl text-center">
              <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">Tổng Trung Bình Bộ Số</span>
              <span className="text-2xl font-black text-white block my-1">{sumStats.avgSum}</span>
              <span className="text-[10px] text-slate-500 block">Tối ưu nhất cho dãy 6 số (Phân phối đỉnh Gauss)</span>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl text-center">
              <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">Tổng Thấp Nhất Từng Ra</span>
              <span className="text-2xl font-black text-white block my-1">{sumStats.minSum}</span>
              <span className="text-[10px] text-slate-500 block">Kỳ quay có bộ số cực nhỏ</span>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl text-center">
              <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">Tổng Cao Nhất Từng Ra</span>
              <span className="text-2xl font-black text-white block my-1">{sumStats.maxSum}</span>
              <span className="text-[10px] text-slate-500 block">Kỳ quay tập trung nhiều số lớn</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-400" />
              Biểu đồ phân phối tổng giải (Theo nhịp Gauss)
            </h4>
            <div className="h-64 w-full bg-white/[0.02] p-4 border border-white/5 rounded-2xl">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sumStats.binData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="range" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ fill: "#34d399", r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-500 text-center leading-relaxed">Phân bố của tổng 6 số chính trong một kỳ quay. Quy luật số học chỉ ra rằng hơn 75% kỳ quay có tổng nằm trong phạm vi lý tưởng từ 130 đến 190.</p>
          </div>
        </div>
      )}
    </div>
  );
}
