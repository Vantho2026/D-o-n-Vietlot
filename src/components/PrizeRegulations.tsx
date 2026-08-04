import React, { useState } from "react";
import { Award, ShieldCheck, Coins, FileText, Calculator, Clock, MapPin, Percent, HelpCircle, CheckCircle2, ChevronDown, ChevronUp, Info } from "lucide-react";

export default function PrizeRegulations() {
  const [activeChannel, setActiveChannel] = useState<"pos" | "sms">("pos");
  const [calcValue, setCalcValue] = useState<string>("43137012450"); // Default to Jackpot 1
  
  // Accordion states for POS rules
  const [posOpen, setPosOpen] = useState({
    authority: true,
    documents: false,
    delegation: false,
    timeline: false,
    tax: false,
  });

  // Accordion states for SMS rules
  const [smsOpen, setSmsOpen] = useState({
    timeline: true,
    conditions: false,
    documents: false,
    payment: false,
  });

  const togglePos = (key: keyof typeof posOpen) => {
    setPosOpen({ ...posOpen, [key]: !posOpen[key] });
  };

  const toggleSms = (key: keyof typeof smsOpen) => {
    setSmsOpen({ ...smsOpen, [key]: !smsOpen[key] });
  };

  // Tax and Payout calculations
  const calculatePayout = (amountStr: string) => {
    const amount = parseFloat(amountStr.replace(/[^0-9]/g, ""));
    if (isNaN(amount) || amount <= 0) return null;

    // Tax is 10% on the amount exceeding 10,000,000 VND
    const taxableAmount = Math.max(0, amount - 10000000);
    const tax = taxableAmount * 0.1;
    const netPayout = amount - tax;

    // Authority determined by prize value
    let posAuthority = "";
    let posDesc = "";
    let smsAuthority = "";
    let smsDesc = "";

    // POS authority rules
    if (amount <= 10000000000) {
      posAuthority = "Đại lý Vietlott được ủy quyền";
      posDesc = "Vietlott ủy quyền cho Đại lý tổ chức tiếp nhận và chi trả thưởng trực tiếp cho khách hàng.";
    } else if (amount < 70000000000) {
      posAuthority = "Chi nhánh quản lý địa bàn";
      posDesc = "Chi nhánh quản lý địa bàn phát hành vé trúng thưởng chịu trách nhiệm tiếp nhận hồ sơ và tổ chức chi trả.";
    } else {
      posAuthority = "Trụ sở chính Vietlott (Hà Nội)";
      posDesc = "Trụ sở chính Vietlott trực tiếp tiếp nhận đề nghị lĩnh thưởng và tổ chức trả thưởng cho quý khách.";
    }

    // SMS authority rules
    if (amount <= 10000000) {
      smsAuthority = "Đại lý chuyển khoản tự động";
      smsDesc = "Hệ thống tự động chuyển trực tiếp vào tài khoản nhận thưởng đã đăng ký trong vòng 05 ngày làm việc.";
    } else if (amount <= 10000000000) {
      smsAuthority = "Đại lý (Thông báo SMS/App)";
      smsDesc = "Đại lý gửi thông báo xác nhận qua App/SMS trong vòng 01 ngày. Chuyển khoản trong vòng 05 ngày làm việc sau khi người dùng xác nhận.";
    } else {
      smsAuthority = "Trụ sở chính hoặc Chi nhánh Vietlott";
      smsDesc = "Trụ sở chính hoặc Chi nhánh tiếp nhận đề nghị và chi trả trực tiếp bằng chuyển khoản vào tài khoản ngân hàng của người lĩnh thưởng.";
    }

    return {
      gross: amount,
      tax: tax,
      net: netPayout,
      posAuthority,
      posDesc,
      smsAuthority,
      smsDesc,
    };
  };

  const calcResult = calculatePayout(calcValue);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="prize-regulations-container">
      {/* LEFT COLUMN: Prize structure table (5 Cols) */}
      <div className="lg:col-span-5 space-y-4">
        <div className="glass-panel p-5 rounded-3xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              <Award className="h-5 w-5 text-red-500 animate-pulse" />
              Cơ Cấu Giải Thưởng & Giá Trị Kỳ Mới Nhất
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Thống kê kết quả phân giải thực tế của kỳ quay hiện tại (Kỳ quay #01375).
            </p>
          </div>

          {/* Jackpots Display */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-red-600/20 to-red-950/40 border border-red-500/20 p-4 rounded-2xl text-center shadow-[0_0_15px_rgba(239,68,68,0.05)]">
              <span className="text-[10px] text-red-400 font-extrabold uppercase tracking-wider block mb-0.5">Giá trị Jackpot 1</span>
              <span className="text-base sm:text-lg font-black text-red-200 block drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">43.137.012.450 ₫</span>
              <span className="text-[10px] text-slate-400 block mt-1">Cơ hội bùng nổ kỳ tiếp theo</span>
            </div>
            <div className="bg-gradient-to-br from-amber-600/15 to-amber-950/40 border border-amber-500/20 p-4 rounded-2xl text-center shadow-[0_0_15px_rgba(245,158,11,0.05)]">
              <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-wider block mb-0.5">Giá trị Jackpot 2</span>
              <span className="text-base sm:text-lg font-black text-amber-200 block drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">3.873.808.750 ₫</span>
              <span className="text-[10px] text-slate-400 block mt-1">Đã xuất hiện 1 người trúng</span>
            </div>
          </div>

          {/* Prize Table */}
          <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-white/5 text-slate-300 font-bold uppercase tracking-wider border-b border-white/5">
                <tr>
                  <th className="px-3.5 py-2.5">Hạng Giải</th>
                  <th className="px-3.5 py-2.5 text-center">Trùng Khớp</th>
                  <th className="px-3.5 py-2.5 text-center">Số Giải</th>
                  <th className="px-3.5 py-2.5 text-right">Giá Trị Giải</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                <tr className="hover:bg-white/[0.01]">
                  <td className="px-3.5 py-2.5 font-bold text-red-400">Jackpot 1</td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-center gap-0.5">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <span key={i} className="h-3.5 w-3.5 rounded-full bg-red-500 border border-red-400 shadow-[0_0_4px_rgba(239,68,68,0.5)]"></span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-bold">0</td>
                  <td className="px-3.5 py-2.5 text-right font-black text-red-200">Trôi giải (Tích luỹ)</td>
                </tr>
                <tr className="hover:bg-white/[0.01]">
                  <td className="px-3.5 py-2.5 font-bold text-amber-400">Jackpot 2</td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-center items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className="h-3.5 w-3.5 rounded-full bg-red-500"></span>
                      ))}
                      <span className="text-slate-500 text-[10px] font-bold mx-0.5">|</span>
                      <span className="h-3.5 w-3.5 rounded-full bg-amber-500 border border-amber-400 shadow-[0_0_4px_rgba(245,158,11,0.5)] animate-pulse"></span>
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-bold">1</td>
                  <td className="px-3.5 py-2.5 text-right font-black text-amber-300">3.873.808.750 ₫</td>
                </tr>
                <tr className="hover:bg-white/[0.01]">
                  <td className="px-3.5 py-2.5 font-semibold text-white">Giải Nhất</td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className="h-3.5 w-3.5 rounded-full bg-red-500"></span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-bold">8</td>
                  <td className="px-3.5 py-2.5 text-right font-bold text-white">40.000.000 ₫</td>
                </tr>
                <tr className="hover:bg-white/[0.01]">
                  <td className="px-3.5 py-2.5 text-slate-300">Giải Nhì</td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-center gap-0.5">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <span key={i} className="h-3.5 w-3.5 rounded-full bg-red-500"></span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center">724</td>
                  <td className="px-3.5 py-2.5 text-right font-bold text-slate-300">500.000 ₫</td>
                </tr>
                <tr className="hover:bg-white/[0.01]">
                  <td className="px-3.5 py-2.5 text-slate-400">Giải Ba</td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-center gap-0.5">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <span key={i} className="h-3.5 w-3.5 rounded-full bg-red-500"></span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center">16.009</td>
                  <td className="px-3.5 py-2.5 text-right">50.000 ₫</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400/80 px-1">
            <span>*Xác suất trúng Jackpot 1: 1/28.989.675</span>
            <span>*Xác suất trúng Jackpot 2: 1/4.831.612</span>
          </div>
        </div>

        {/* Dynamic Tax and Payout Calculator */}
        <div className="glass-panel p-5 rounded-3xl space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-400" />
              Công Cụ Tính Thuế TNCN &amp; Nơi Nhận Thưởng
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Nhập giá trị trúng giải để tính thuế thu nhập cá nhân (10% phần vượt trên 10 triệu đồng) và xem cơ quan tiếp nhận trả thưởng tương ứng.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng giá trị trúng thưởng (VND):</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ví dụ: 43137012450"
                  value={calcValue}
                  onChange={(e) => setCalcValue(e.target.value.replace(/[^0-9]/g, ""))}
                  className="w-full px-3.5 py-2 rounded-xl border border-white/5 text-sm font-black focus:outline-none focus:border-emerald-500 bg-white/[0.02] text-white"
                />
                <button
                  type="button"
                  onClick={() => setCalcValue("43137012450")}
                  className="text-[10px] font-bold text-slate-300 hover:text-white border border-white/5 px-2.5 py-2 rounded-xl bg-white/[0.02]"
                >
                  JP1
                </button>
                <button
                  type="button"
                  onClick={() => setCalcValue("3873808750")}
                  className="text-[10px] font-bold text-slate-300 hover:text-white border border-white/5 px-2.5 py-2 rounded-xl bg-white/[0.02]"
                >
                  JP2
                </button>
              </div>
            </div>

            {calcResult && (
              <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-3.5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-medium block">Thuế TNCN (10%):</span>
                    <span className="text-xs font-bold text-red-400 block">{formatVND(calcResult.tax)}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-emerald-400 font-bold block">Thực nhận (Net):</span>
                    <span className="text-sm font-black text-emerald-300 block drop-shadow-[0_0_8px_rgba(16,185,129,0.25)]">{formatVND(calcResult.net)}</span>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 space-y-2">
                  <div className="flex items-start gap-1.5 text-xs">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Nơi nhận hàng (Vé Thiết bị đầu cuối - POS):</span>
                      <strong className="text-white text-xs block mt-0.5">{calcResult.posAuthority}</strong>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{calcResult.posDesc}</p>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-2.5 flex items-start gap-1.5 text-xs">
                    <MapPin className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Nơi nhận hàng (Kênh Điện thoại - SMS):</span>
                      <strong className="text-white text-xs block mt-0.5">{calcResult.smsAuthority}</strong>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{calcResult.smsDesc}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive rules (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
        <div className="glass-panel p-6 rounded-3xl space-y-6 h-full flex flex-col justify-between">
          <div>
            {/* Header with Channel Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  Quy Định Trả Thưởng &amp; Điều Kiện Lĩnh Thưởng
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Cẩm nang chi tiết hướng dẫn nhận giải thưởng Vietlott Power 6/55 chính xác theo pháp luật.
                </p>
              </div>

              {/* Channel Selector */}
              <div className="flex gap-1.5 bg-white/5 p-1 rounded-xl border border-white/5 self-start">
                <button
                  onClick={() => setActiveChannel("pos")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeChannel === "pos"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Vé POS (Tại quầy)
                </button>
                <button
                  onClick={() => setActiveChannel("sms")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeChannel === "sms"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Vé SMS (Điện thoại)
                </button>
              </div>
            </div>

            {/* CHANNEL 1: POINT OF SALE TERMINAL (POS) */}
            {activeChannel === "pos" && (
              <div className="space-y-3.5 mt-5 animate-fade-in">
                {/* Rule 1: Decentralization of Authority */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => togglePos("authority")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" />
                      1. Ủy quyền và phân cấp trả thưởng
                    </span>
                    {posOpen.authority ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {posOpen.authority && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">a</span>
                        <p><strong>Dưới hoặc bằng 10 tỷ đồng:</strong> Vietlott ủy quyền trực tiếp cho <strong>Đại lý</strong> tổ chức chi trả thưởng nhanh chóng.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">b</span>
                        <p><strong>Từ trên 10 tỷ đồng đến dưới 70 tỷ đồng:</strong> <strong>Chi nhánh quản lý địa bàn</strong> tiếp nhận hồ sơ đề nghị lĩnh thưởng và trả thưởng.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">c</span>
                        <p><strong>Từ 70 tỷ đồng trở lên:</strong> <strong>Trụ sở chính Vietlott</strong> chịu trách nhiệm trực tiếp tiếp nhận và hoàn thiện thủ tục trao thưởng.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Rule 2: Document Requirements */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => togglePos("documents")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0" />
                      2. Hồ sơ tài liệu lĩnh thưởng
                    </span>
                    {posOpen.documents ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {posOpen.documents && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <p className="text-slate-400 italic">Người lĩnh thưởng cần chuẩn bị đầy đủ bộ hồ sơ gồm các bản gốc sau:</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Vé trúng thưởng gốc:</strong> Phải còn nguyên vẹn, đáp ứng toàn bộ điều kiện phát hành (không rách rời, chắp vá, tẩy xóa, nhìn rõ các thông tin).</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Giấy tờ tùy thân hợp lệ:</strong> CCCD, CMND hoặc Hộ chiếu (bản gốc, còn hạn) để đối chiếu thông tin điền ở mặt sau vé.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Giấy ủy quyền lĩnh thưởng hợp lệ:</strong> Chỉ áp dụng trong trường hợp người trúng thưởng ủy quyền cho người khác đi lĩnh thay.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Rule 3: Authorized Representative */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => togglePos("delegation")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      3. Quy trình ủy quyền lĩnh thưởng
                    </span>
                    {posOpen.delegation ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {posOpen.delegation && (
                    <div className="p-4 text-xs text-slate-300 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <p>
                        Nếu người trúng thưởng gặp nguyên nhân khách quan bất khả kháng (ốm đau, bệnh tật, đi công tác xa,...) không thể trực tiếp đến lĩnh thưởng:
                      </p>
                      <div className="mt-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl text-amber-300 flex items-start gap-2">
                        <Info className="h-4 w-4 shrink-0 mt-0.5" />
                        <span><strong>Yêu cầu pháp lý bắt buộc:</strong> Việc ủy quyền phải được lập thành <strong>văn bản ủy quyền hợp lệ</strong>, có chữ ký xác nhận của chính quyền cấp Xã, Phường, Thị trấn nơi cư trú của người trúng thưởng.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Rule 4: Claim Deadline & Payment speed */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => togglePos("timeline")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0" />
                      4. Thời hạn &amp; Thời gian nhận thưởng
                    </span>
                    {posOpen.timeline ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {posOpen.timeline && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Thời hạn lĩnh thưởng:</strong> Tối đa là <strong>60 ngày</strong> kể từ ngày chính thức xác định kết quả QSMT. Quá thời hạn này vé không còn giá trị lĩnh thưởng và tiền thưởng sẽ bổ sung vào quỹ phúc lợi công cộng.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Tiếp nhận yêu cầu:</strong> Bắt đầu sau ít nhất <strong>60 phút</strong> kể từ khi kết quả QSMT chính thức được công bố trên website Vietlott.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p><strong>Thời gian chi tiền:</strong> Chậm nhất là <strong>05 ngày làm việc</strong> kể từ ngày Vietlott nhận được hồ sơ hợp lệ. Nếu có tranh chấp/khiếu nại, thời gian trả thưởng sẽ kéo dài đến khi có kết luận chính thức của cơ quan nhà nước.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CHANNEL 2: PHONE DISTRIBUTION (SMS) */}
            {activeChannel === "sms" && (
              <div className="space-y-3.5 mt-5 animate-fade-in">
                {/* SMS Rule 1: Automated Payment schedule */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => toggleSms("timeline")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0" />
                      1. Thời gian &amp; Quy trình chi tiền tự động
                    </span>
                    {smsOpen.timeline ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {smsOpen.timeline && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Giải từ 10 triệu đồng trở xuống:</strong> Đại lý tự động trả thưởng trực tiếp vào tài khoản nhận thưởng đã liên kết của người trúng chậm nhất <strong>05 ngày làm việc</strong> kể từ ngày QSMT.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Giải trên 10 triệu đến dưới 10 tỷ đồng:</strong> Đại lý gửi tin nhắn SMS/App chậm nhất 1 ngày. Thời gian thanh toán là <strong>05 ngày làm việc</strong> sau khi người dùng xác nhận tài khoản nhận thưởng.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Giải trên 10 tỷ đồng:</strong> Người lĩnh thưởng làm việc trực tiếp với Trụ sở chính để nhận thanh toán bằng chuyển khoản chậm nhất <strong>05 ngày làm việc</strong> kể từ ngày Vietlott nhận được yêu cầu.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* SMS Rule 2: Ticket eligibility */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => toggleSms("conditions")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      2. Điều kiện hợp lệ của vé trúng thưởng điện tử
                    </span>
                    {smsOpen.conditions ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {smsOpen.conditions && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <p className="text-slate-400 italic">Vé được coi là hợp lệ khi thỏa mãn đồng thời cả 4 điều kiện sau:</p>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                        <p>Được ghi nhận thành công trên hệ thống máy chủ Vietlott trước thời gian khóa sổ bán vé quy định.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                        <p>Trạng thái chưa từng được ghi nhận là đã thanh toán/chi thưởng trên hệ thống.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                        <p>Còn trong thời hạn lĩnh thưởng theo quy chế 60 ngày.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">4</span>
                        <p>Thông tin đăng ký dự thưởng của số điện thoại trùng khớp 100% với thông tin cá nhân đã xác thực tài khoản.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* SMS Rule 3: Account detail discrepancies */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => toggleSms("documents")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0" />
                      3. Giải quyết lệch thông tin tài khoản &amp; Giấy tờ
                    </span>
                    {smsOpen.documents ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {smsOpen.documents && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <p>Trường hợp thông tin CMND/CCCD thực tế không khớp với thông tin lưu trên hệ thống Vietlott SMS:</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Mất giấy tờ tùy thân:</strong> Người trúng phải tiến hành làm lại giấy tờ mới và cập nhật xác thực thông tin tài khoản dự thưởng trước khi lĩnh.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Có Hộ chiếu thay thế:</strong> Người trúng có thể dùng Hộ chiếu gốc chứa số CMND/CCCD cũ trùng với hệ thống để đối chứng.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Giấy tờ hết hạn/mờ chữ:</strong> Bắt buộc làm lại giấy tờ mới và cập nhật thông tin trên ứng dụng trước khi lập thủ tục nhận giải.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* SMS Rule 4: Payment forms */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01]">
                  <button
                    onClick={() => toggleSms("payment")}
                    className="w-full flex justify-between items-center px-4 py-3 bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                      <Coins className="h-4 w-4 shrink-0" />
                      4. Phương thức thanh toán trả thưởng
                    </span>
                    {smsOpen.payment ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </button>
                  {smsOpen.payment && (
                    <div className="p-4 text-xs text-slate-300 space-y-2.5 border-t border-white/5 leading-relaxed bg-[#0c1221]/30">
                      <p>Thực hiện thanh toán hoàn toàn bằng hình thức không dùng tiền mặt để bảo mật và an toàn:</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Đối với vé do Đại lý chi trả:</strong> Thanh toán tự động bằng cách chuyển khoản ngân hàng qua hệ thống trực tiếp vào tài khoản nhận thưởng người chơi đã đăng ký.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p><strong>Đối với vé do Vietlott chi trả (Jackpot):</strong> Chuyển khoản ngân hàng trực tiếp vào số tài khoản do người lĩnh thưởng yêu cầu lúc kê khai hồ sơ.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom regulatory note */}
          <div className="flex gap-2.5 p-4 bg-white/[0.02] rounded-2xl border border-white/5 text-xs text-slate-400/90 mt-4">
            <Percent className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <span>
              <strong>Lưu ý về Thuế Thu Nhập Cá Nhân (TNCN):</strong> Theo Thông tư số 111/2013/TT-BTC của Bộ Tài chính, người trúng giải thưởng có giá trị lớn hơn 10 triệu đồng có nghĩa vụ nộp thuế TNCN với thuế suất <strong>10%</strong> cho phần giá trị trúng thưởng vượt trên 10 triệu đồng. Khoản thuế này sẽ được khấu trừ tự động ngay tại nguồn trước khi thực chi tiền thưởng.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
