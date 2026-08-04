import React from "react";
import { NumberStats, PairStats } from "../types";
import { TrendingUp, AlertTriangle, Layers, Shuffle } from "lucide-react";

interface OverviewStatsProps {
  numberStats: NumberStats[];
  pairStats: PairStats[];
}

export default function OverviewStats({ numberStats, pairStats }: OverviewStatsProps) {
  // Find top hot number
  const hotNumber = [...numberStats].sort((a, b) => b.frequency - a.frequency)[0];

  // Find longest gan (coldest/lagging number)
  const longestGan = [...numberStats].sort((a, b) => b.lag - a.lag)[0];

  // Find top co-occurring pair
  const topPair = pairStats[0];

  // Calculate average frequency
  const totalAppearances = numberStats.reduce((acc, s) => acc + s.frequency, 0);
  const avgFrequency = (totalAppearances / 55).toFixed(1);

  const statsCards = [
    {
      id: "hot",
      title: "Con Số Hot Nhất",
      value: hotNumber ? `Số ${hotNumber.number.toString().padStart(2, "0")}` : "--",
      desc: `Xuất hiện ${hotNumber?.frequency || 0} lần (${hotNumber?.percentage || 0}%)`,
      icon: <TrendingUp className="h-5 w-5 text-emerald-400" />,
      colorClass: "glass-card-emerald",
    },
    {
      id: "cold",
      title: "Con Số Gan Lì Nhất",
      value: longestGan ? `Số ${longestGan.number.toString().padStart(2, "0")}` : "--",
      desc: `Đã ${longestGan?.lag || 0} kỳ quay chưa xuất hiện`,
      icon: <AlertTriangle className="h-5 w-5 text-amber-400" />,
      colorClass: "glass-card-amber",
    },
    {
      id: "pair",
      title: "Cặp Song Thủ Thường Gặp",
      value: topPair ? `${topPair.num1.toString().padStart(2, "0")} - ${topPair.num2.toString().padStart(2, "0")}` : "--",
      desc: `Đi cùng nhau ${topPair?.frequency || 0} lần`,
      icon: <Layers className="h-5 w-5 text-indigo-400" />,
      colorClass: "glass-card-indigo",
    },
    {
      id: "avg",
      title: "Tần Suất Trung Bình",
      value: `${avgFrequency} lần`,
      desc: "Trung bình mỗi số từ 01-55 xuất hiện",
      icon: <Shuffle className="h-5 w-5 text-slate-300" />,
      colorClass: "glass-card-slate",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="overview-stats-grid">
      {statsCards.map((card) => (
        <div
          key={card.id}
          id={`stats-card-${card.id}`}
          className={`flex flex-col p-5 rounded-2xl border ${card.colorClass} transition-all duration-300 hover:-translate-y-0.5`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold tracking-wider uppercase opacity-80">{card.title}</span>
            <div className="p-2 rounded-xl bg-white/5 border border-white/10 shadow-xs">{card.icon}</div>
          </div>
          <div className="text-2xl md:text-3xl font-black tracking-tight mb-1 text-white">{card.value}</div>
          <div className="text-xs opacity-75">{card.desc}</div>
        </div>
      ))}
    </div>
  );
}
