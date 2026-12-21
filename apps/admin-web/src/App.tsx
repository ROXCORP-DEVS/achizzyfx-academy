import React, { useState } from "react";
import {
  BookOpen,
  Layers,
  FileCode,
  Smartphone,
  Plus,
  Play,
  Award,
  ShieldAlert,
  Sliders,
  TrendingUp,
  Zap,
  HelpCircle,
  Video,
  Upload,
  Save,
  CheckCircle2,
  Lock,
  Globe
} from "lucide-react";

interface BlockItem {
  id: string;
  type: string;
  data: any;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"builder" | "students" | "analytics">("builder");
  const [selectedCourse, setSelectedCourse] = useState("course-1");
  const [selectedModule, setSelectedModule] = useState("mod-1");
  const [selectedLesson, setSelectedLesson] = useState("les-1");
  const [isPublished, setIsPublished] = useState(true);

  // Sample Block Stack for active lesson
  const [blocks, setBlocks] = useState<BlockItem[]>([
    {
      id: "b1",
      type: "micro_concept",
      data: {
        eyebrow: "SMALL ACCOUNT SURVIVAL",
        headline: "Why 0.10 Lots on Gold Kills a $50 Account",
        body_markdown: "Spot Gold (**XAU/USD**) moves $10 per pip on 1.00 standard lot. Opening **0.10 lots** exposes you to **$1.00 per pip**. A 30-pip market fluctuation wipes **$30 (60% of a $50 account)**.",
        key_rule_callout: "Rule #1: On accounts under $100, strictly stick to 0.01 micro lots!"
      }
    },
    {
      id: "b2",
      type: "slider_risk_lab",
      data: {
        account_balance_usd: 50,
        ngn_rate_hint: 1600,
        pair: "XAU/USD",
        stop_loss_pips: 30,
        max_safe_risk_percent: 2.0,
        min_lot: 0.01,
        max_lot: 0.20,
        prompt: "Adjust lot size slider to survive a 30-pip Gold SL within 2.0% ($1.00) risk limit.",
        blowup_simulation_message: "At 0.10 lots, a 30-pip wick wipes $30.00 (60% of your account)!"
      }
    }
  ]);

  const [activeBlockId, setActiveBlockId] = useState<string>("b1");
  const [csvText, setCsvText] = useState("");

  const activeBlock = blocks.find(b => b.id === activeBlockId) || blocks[0];

  const updateActiveBlockData = (key: string, value: any) => {
    setBlocks(blocks.map(b => {
      if (b.id === activeBlockId) {
        return { ...b, data: { ...b.data, [key]: value } };
      }
      return b;
    }));
  };

  const addBlock = (type: string) => {
    const newId = `b${blocks.length + 1}`;
    const defaultData: Record<string, any> = {
      micro_concept: { eyebrow: "NEW CONCEPT", headline: "New Concept Headline", body_markdown: "Concept details..." },
      setup_swipe: { pair: "XAU/USD", timeframes: ["H4", "M15"], chart_image_url: "https://achizzyfx.com/assets/drills/gold-trap-01.jpg", context_bullets: ["H4 bearish bias"], correct_action: "SKIP_TRAP", trap_bonus_xp: 30, explanation: "Spread expansion trap." },
      slider_risk_lab: { account_balance_usd: 100, ngn_rate_hint: 1600, pair: "XAU/USD", stop_loss_pips: 20, max_safe_risk_percent: 2.0, min_lot: 0.01, max_lot: 0.50, prompt: "Size your position safely.", blowup_simulation_message: "Over-leveraging leads to account blowup." },
      candle_replay: { pair: "XAU/USD", timeframe: "M15", initial_visible_count: 40, candles: [], allowed_actions: ["BUY", "SELL", "SKIP"], min_rr_ratio: 1.5, aegis_reference_zone: { entry: 2642.5, sl: 2637.0, tp: 2653.5 }, debrief: "SL below swing low protected the position." },
      news_shock: { headline: "US CPI prints +0.4% vs +0.2% expected", timer_seconds: 15, target_asset: "XAU/USD", options: ["BULLISH_SPIKE", "BEARISH_DROP", "AVOID_VOLATILITY"], correct_option: "BEARISH_DROP", explanation: "High CPI pushes USD yields up and Gold down." },
      checkpoint_quiz: { question_markdown: "What is the maximum recommended daily drawdown?", options: [{ id: "a", text: "5%" }, { id: "b", text: "20%" }], correct_option_id: "a", weight_points: 10, explanation: "Cap daily loss at 5%." },
      micro_video: { cloudflare_video_uid: "cf_uid_123", title: "Gold Execution Breakdown", duration_seconds: 180, key_timestamps: [], text_summary_fallback: "Video summary..." }
    };

    const newBlockItem: BlockItem = {
      id: newId,
      type,
      data: defaultData[type] || {}
    };

    setBlocks([...blocks, newBlockItem]);
    setActiveBlockId(newId);
  };

  const parseCsvCandles = () => {
    if (!csvText.trim()) return;
    const lines = csvText.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    const parsedCandles = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",");
      if (parts.length >= 5) {
        parsedCandles.push({
          t: i * 900,
          o: parseFloat(parts[1]),
          h: parseFloat(parts[2]),
          l: parseFloat(parts[3]),
          c: parseFloat(parts[4])
        });
      }
    }
    if (parsedCandles.length > 0) {
      updateActiveBlockData("candles", parsedCandles);
      alert(`Parsed ${parsedCandles.length} OHLC candles into Replay Block!`);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0B120E] text-[#F8FAFC]">
      {/* Top Header */}
      <header className="flex h-14 items-center justify-between border-b border-[rgba(229,185,76,0.22)] bg-[#121C16] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5B94C] bg-[#18241D]">
            <Award className="h-5 w-5 text-[#E5B94C]" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-wide text-[#F8FAFC]">ACHIZZYFX ACADEMY</h1>
            <p className="text-[10px] font-mono-numbers text-[#E5B94C]">ADMIN VISUAL COURSE BUILDER v1.0</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <nav className="flex gap-2">
            <button
              onClick={() => setActiveTab("builder")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === "builder" ? "bg-[#E5B94C] text-[#0B120E]" : "text-[#CBD5E1] hover:bg-[#18241D]"}`}
            >
              Course Builder
            </button>
            <button
              onClick={() => setActiveTab("students")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === "students" ? "bg-[#E5B94C] text-[#0B120E]" : "text-[#CBD5E1] hover:bg-[#18241D]"}`}
            >
              Students & Entitlements
            </button>
          </nav>

          <div className="h-4 w-px bg-[rgba(255,255,255,0.1)]" />

          <button
            onClick={() => setIsPublished(!isPublished)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${isPublished ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]" : "border-[#E5B94C]/40 bg-[#E5B94C]/10 text-[#E5B94C]"}`}
          >
            {isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {isPublished ? "PUBLISHED (V1)" : "SAVE DRAFT"}
          </button>
        </div>
      </header>

      {/* 3-Pane Workstation Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Pane 1: Curriculum Hierarchy Tree & Block Stack (Left 280px) */}
        <aside className="flex w-72 flex-col border-r border-[rgba(255,255,255,0.08)] bg-[#121C16]">
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)]">
            <div className="flex items-center justify-between text-xs font-bold text-[#E5B94C]">
              <span>CURRICULUM TREE</span>
              <span className="rounded bg-[#22C55E]/20 px-1.5 py-0.5 text-[10px] text-[#22C55E]">FREE TIER</span>
            </div>
            <select
              value={selectedCourse}
              onChange={e => setSelectedCourse(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2 text-xs text-[#F8FAFC]"
            >
              <option value="course-1">Course 1: Small-Account Survival</option>
              <option value="course-2">Course 2: Aegis Multi-Timeframe</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <div className="rounded-lg border border-[rgba(229,185,76,0.3)] bg-[#18241D] p-2.5">
              <div className="text-xs font-bold text-[#F8FAFC]">Module 1: Lot Sizing & Risk</div>
              <div className="mt-1 text-[11px] text-[#94A3B8]">2 Lessons · 0 Checkpoints</div>
            </div>

            <div className="ml-3 space-y-1">
              <div className="flex items-center gap-2 rounded-lg bg-[#E5B94C]/10 p-2 text-xs font-semibold text-[#E5B94C]">
                <BookOpen className="h-3.5 w-3.5" />
                Lesson 1.1: Why 0.10 Gold Kills $50
              </div>
            </div>

            <div className="mt-4 pt-2 border-t border-[rgba(255,255,255,0.08)]">
              <div className="flex items-center justify-between text-xs font-bold text-[#E5B94C] mb-2">
                <span>BLOCK STACK ({blocks.length})</span>
              </div>

              <div className="space-y-1.5">
                {blocks.map((b, idx) => (
                  <button
                    key={b.id}
                    onClick={() => setActiveBlockId(b.id)}
                    className={`flex w-full items-center justify-between rounded-lg border p-2 text-left text-xs transition ${activeBlockId === b.id ? "border-[#E5B94C] bg-[#18241D] text-[#E5B94C]" : "border-[rgba(255,255,255,0.08)] bg-[#0B120E] text-[#CBD5E1] hover:bg-[#18241D]"}`}
                  >
                    <span className="font-mono-numbers">#{idx + 1} {b.type}</span>
                    {activeBlockId === b.id && <div className="h-2 w-2 rounded-full bg-[#E5B94C]" />}
                  </button>
                ))}
              </div>

              {/* Add Block Selector */}
              <div className="mt-4">
                <div className="text-[11px] font-bold text-[#94A3B8] mb-1.5">+ ADD INTERACTIVE BLOCK</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => addBlock("micro_concept")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <Layers className="h-3 w-3" /> Concept
                  </button>
                  <button onClick={() => addBlock("setup_swipe")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <Zap className="h-3 w-3" /> Aegis Drill
                  </button>
                  <button onClick={() => addBlock("slider_risk_lab")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <Sliders className="h-3 w-3" /> Risk Lab
                  </button>
                  <button onClick={() => addBlock("candle_replay")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <TrendingUp className="h-3 w-3" /> Replay
                  </button>
                  <button onClick={() => addBlock("news_shock")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <ShieldAlert className="h-3 w-3" /> Macro
                  </button>
                  <button onClick={() => addBlock("checkpoint_quiz")} className="flex items-center gap-1 rounded bg-[#18241D] p-1.5 text-[10px] text-[#CBD5E1] hover:bg-[#E5B94C]/20 hover:text-[#E5B94C]">
                    <HelpCircle className="h-3 w-3" /> Quiz
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Pane 2: Block Form Configurator (Center Flexible) */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-[#0B120E] p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-3">
            <div>
              <span className="text-xs font-mono-numbers text-[#E5B94C]">BLOCK TYPE: {activeBlock.type.toUpperCase()}</span>
              <h2 className="text-lg font-bold text-[#F8FAFC]">Configure Block Properties</h2>
            </div>
          </div>

          {/* Form Editors by Type */}
          {activeBlock.type === "micro_concept" && (
            <div className="space-y-4 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#121C16] p-4">
              <div>
                <label className="text-xs font-semibold text-[#94A3B8]">Eyebrow Label</label>
                <input
                  type="text"
                  value={activeBlock.data.eyebrow || ""}
                  onChange={e => updateActiveBlockData("eyebrow", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#94A3B8]">Headline</label>
                <input
                  type="text"
                  value={activeBlock.data.headline || ""}
                  onChange={e => updateActiveBlockData("headline", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#94A3B8]">Body Markdown (Max 80 Words)</label>
                <textarea
                  rows={3}
                  value={activeBlock.data.body_markdown || ""}
                  onChange={e => updateActiveBlockData("body_markdown", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#E5B94C]">Key Rule Callout Box</label>
                <input
                  type="text"
                  value={activeBlock.data.key_rule_callout || ""}
                  onChange={e => updateActiveBlockData("key_rule_callout", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E5B94C]/40 bg-[#18241D] p-2.5 text-xs text-[#E5B94C]"
                />
              </div>
            </div>
          )}

          {activeBlock.type === "slider_risk_lab" && (
            <div className="space-y-4 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#121C16] p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8]">Account Balance ($)</label>
                  <input
                    type="number"
                    value={activeBlock.data.account_balance_usd || 50}
                    onChange={e => updateActiveBlockData("account_balance_usd", parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8]">Stop Loss (Pips)</label>
                  <input
                    type="number"
                    value={activeBlock.data.stop_loss_pips || 30}
                    onChange={e => updateActiveBlockData("stop_loss_pips", parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#94A3B8]">Interactive Prompt</label>
                <input
                  type="text"
                  value={activeBlock.data.prompt || ""}
                  onChange={e => updateActiveBlockData("prompt", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#EF4444]">Blowup Simulation Message</label>
                <input
                  type="text"
                  value={activeBlock.data.blowup_simulation_message || ""}
                  onChange={e => updateActiveBlockData("blowup_simulation_message", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-2.5 text-xs text-[#EF4444]"
                />
              </div>
            </div>
          )}

          {activeBlock.type === "candle_replay" && (
            <div className="space-y-4 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#121C16] p-4">
              <div>
                <label className="text-xs font-semibold text-[#E5B94C]">TradingView / MT5 CSV OHLC Parser</label>
                <textarea
                  rows={4}
                  placeholder="Paste CSV lines (time, open, high, low, close)..."
                  value={csvText}
                  onChange={e => setCsvText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B120E] p-2.5 font-mono-numbers text-xs text-[#F8FAFC]"
                />
                <button
                  onClick={parseCsvCandles}
                  className="mt-2 flex items-center gap-2 rounded-lg bg-[#E5B94C] px-3 py-1.5 text-xs font-bold text-[#0B120E]"
                >
                  <Upload className="h-3.5 w-3.5" /> Parse OHLC CSV to Replay Block
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Pane 3: Live 390×844 Mobile Simulator Preview (Right) */}
        <aside className="flex w-[420px] flex-col border-l border-[rgba(255,255,255,0.08)] bg-[#121C16] p-6 items-center justify-center">
          <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8] mb-3">
            <Smartphone className="h-4 w-4 text-[#E5B94C]" />
            <span>390 × 844 LIVE MOBILE PREVIEW</span>
          </div>

          {/* Phone Shell */}
          <div className="h-[740px] w-[360px] overflow-hidden rounded-[36px] border-4 border-[#18241D] bg-[#0B120E] p-4 shadow-2xl relative flex flex-col justify-between">
            {/* Top Speaker Notch */}
            <div className="mx-auto h-4 w-28 rounded-full bg-[#18241D]" />

            {/* Mobile Block Content Display */}
            <div className="flex-1 my-4 overflow-y-auto space-y-4">
              {activeBlock.type === "micro_concept" && (
                <div className="rounded-2xl border border-[rgba(229,185,76,0.22)] bg-[#121C16] p-4 space-y-3">
                  <div className="inline-block rounded-full bg-[#E5B94C]/20 px-2.5 py-0.5 text-[9px] font-bold text-[#E5B94C]">
                    {activeBlock.data.eyebrow || "CONCEPT"}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#F8FAFC]">{activeBlock.data.headline}</h3>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">{activeBlock.data.body_markdown}</p>
                  {activeBlock.data.key_rule_callout && (
                    <div className="rounded-xl border border-[#E5B94C]/40 bg-[#18241D] p-3 text-xs font-semibold text-[#E5B94C]">
                      {activeBlock.data.key_rule_callout}
                    </div>
                  )}
                </div>
              )}

              {activeBlock.type === "slider_risk_lab" && (
                <div className="rounded-2xl border border-[rgba(229,185,76,0.22)] bg-[#121C16] p-4 space-y-3">
                  <div className="text-xs font-bold text-[#E5B94C]">INTERACTIVE RISK LAB</div>
                  <div className="text-xs text-[#F8FAFC]">{activeBlock.data.prompt}</div>

                  <div className="rounded-xl bg-[#0B120E] p-3 space-y-2">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#94A3B8]">Balance: ${activeBlock.data.account_balance_usd}</span>
                      <span className="text-[#22C55E] font-bold">Max Safe Risk: 2.0% ($1.00)</span>
                    </div>
                    <input type="range" min="0.01" max="0.20" step="0.01" defaultValue="0.01" className="w-full accent-[#E5B94C]" />
                  </div>

                  <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-[11px] text-[#EF4444]">
                    {activeBlock.data.blowup_simulation_message}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Bottom Nav */}
            <div className="flex justify-between border-t border-[rgba(255,255,255,0.08)] pt-3 text-[10px] text-[#94A3B8]">
              <span>Learn</span>
              <span className="text-[#E5B94C] font-bold">Risk Lab</span>
              <span>Journal</span>
              <span>Account</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
