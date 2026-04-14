import { useState, useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical, ArrowLeft, RotateCcw, Check, TrendingUp, TrendingDown,
  Minus, Loader2, Sparkles, ChevronUp, ChevronDown, AlertTriangle, Info, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRisk } from "@/contexts/RiskContext";
import { evaluateRisk, type RiskInput } from "@/lib/riskEngine";
import { startupBenchmarks, targetMarkets, domains } from "@/data/startupBenchmarks";
import { AppNavbar } from "@/components/AppNavbar";
import { streamAI } from "@/lib/aiStream";

// Parse shorthand like "5M", "2.5m", "500k", "10cr", "5l"
function parseInvestmentInput(val: string): number | null {
  const cleaned = val.trim().replace(/[$,\s]/g, "");
  if (!cleaned) return null;
  const match = cleaned.match(/^([0-9]*\.?[0-9]+)\s*(k|m|b|l|cr|lakh|crore)?$/i);
  if (!match) {
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }
  const num = parseFloat(match[1]);
  const suffix = (match[2] || "").toLowerCase();
  switch (suffix) {
    case "k": return num * 1_000;
    case "m": return num * 1_000_000;
    case "b": return num * 1_000_000_000;
    case "l": case "lakh": return num * 100_000 * 0.012;
    case "cr": case "crore": return num * 10_000_000 * 0.012;
    default: return num;
  }
}

function formatUSD(val: number): string {
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val.toFixed(0)}`;
}

function getMarketsForDomain(domain: string): string[] {
  const benchmark = startupBenchmarks.find(b => b.domain.toLowerCase() === domain.toLowerCase());
  if (!benchmark) return targetMarkets;
  // Start with top markets, then add all others
  const top = benchmark.topMarkets;
  const others = targetMarkets.filter(m => !top.includes(m));
  return [...top, ...others];
}

// Identify weak factors (score < 60% of max)
function getWeakFactors(breakdown: { category: string; score: number; maxScore: number }[]) {
  return breakdown.filter(b => (b.score / b.maxScore) < 0.6).map(b => b.category);
}

const Simulator = () => {
  const { result, input, setResult, setInput } = useRisk();
  const navigate = useNavigate();

  const [simInput, setSimInput] = useState<RiskInput | null>(input ? { ...input } : null);
  const [simResult, setSimResult] = useState(result);
  const [aiSummary, setAiSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [investmentText, setInvestmentText] = useState(input ? String(input.investmentAmount) : "0");

  // Investment range based on dataset
  const investRange = useMemo(() => {
    if (!simInput) return { min: 1000, max: 5000000 };
    const bench = startupBenchmarks.find(b => b.domain.toLowerCase() === simInput.domain.toLowerCase());
    if (!bench) return { min: 1000, max: 5000000 };
    return {
      min: Math.max(1000, Math.round(bench.avgInvestment * 0.1)),
      max: Math.round(bench.avgInvestment * 5),
    };
  }, [simInput?.domain]);

  // Dynamic markets for current domain
  const domainMarkets = useMemo(() => {
    if (!simInput) return targetMarkets;
    return getMarketsForDomain(simInput.domain);
  }, [simInput?.domain]);

  // Weak factors from original result
  const weakFactors = useMemo(() => {
    if (!result) return [];
    return getWeakFactors(result.breakdown);
  }, [result]);

  const runSimulation = useCallback((newInput: RiskInput) => {
    setSimInput(newInput);
    setAiSummary("");
    try {
      const res = evaluateRisk(newInput);
      setSimResult(res);
    } catch { /* ignore */ }
  }, []);

  // Auto-generate short AI summary when simResult changes
  useEffect(() => {
    if (!simResult || !result || !simInput || !input) return;
    if (simResult.overallScore === result.overallScore && simInput.targetMarket === input.targetMarket) return;

    const timeout = setTimeout(() => {
      setSummaryLoading(true);
      setAiSummary("");
      let text = "";
      streamAI({
        messages: [{ role: "user", content: "Give a 2-3 sentence summary of how this scenario changes the risk profile compared to the original." }],
        mode: "simulator",
        context: {
          original: { input, score: result.overallScore, riskLevel: result.riskLevel, breakdown: result.breakdown },
          simulated: { input: simInput, score: simResult.overallScore, riskLevel: simResult.riskLevel, breakdown: simResult.breakdown },
        },
        onDelta: (chunk) => { text += chunk; setAiSummary(text); },
        onDone: () => setSummaryLoading(false),
        onError: () => setSummaryLoading(false),
      });
    }, 600);
    return () => clearTimeout(timeout);
  }, [simResult, simInput]);

  // When domain changes, auto-select best market
  useEffect(() => {
    if (!simInput) return;
    const markets = getMarketsForDomain(simInput.domain);
    // If current market isn't a top market for this domain, switch to first top market
    const bench = startupBenchmarks.find(b => b.domain.toLowerCase() === simInput.domain.toLowerCase());
    if (bench && !bench.topMarkets.includes(simInput.targetMarket)) {
      runSimulation({ ...simInput, targetMarket: markets[0] });
    }
  }, [simInput?.domain]);

  const handleQuickScenario = (type: string) => {
    if (!input) return;
    const modified = { ...input };
    const bench = startupBenchmarks.find(b => b.domain.toLowerCase() === input.domain.toLowerCase());
    switch (type) {
      case "funding20":
        modified.investmentAmount = input.investmentAmount * 1.2;
        setInvestmentText(String(Math.round(modified.investmentAmount)));
        break;
      case "topMarket":
        if (bench) modified.targetMarket = bench.topMarkets[0];
        break;
      case "teamDouble":
        modified.teamSize = input.teamSize * 2;
        break;
    }
    runSimulation(modified);
  };

  const handleReset = () => {
    if (!input) return;
    setSimInput({ ...input });
    setSimResult(result);
    setAiSummary("");
    setInvestmentText(String(input.investmentAmount));
  };

  const handleApply = () => {
    if (!simInput || !simResult) return;
    setInput(simInput);
    setResult(simResult);
    navigate("/");
  };

  const handleInvestmentTextChange = (val: string) => {
    setInvestmentText(val);
    const parsed = parseInvestmentInput(val);
    if (parsed !== null && simInput) {
      runSimulation({ ...simInput, investmentAmount: parsed });
    }
  };

  const handleSliderChange = (vals: number[]) => {
    if (!simInput) return;
    const v = vals[0];
    setInvestmentText(String(v));
    runSimulation({ ...simInput, investmentAmount: v });
  };

  const handleTeamChange = (delta: number) => {
    if (!simInput) return;
    const newSize = Math.max(1, simInput.teamSize + delta);
    runSimulation({ ...simInput, teamSize: newSize });
  };

  if (!result || !input) {
    return (
      <div className="min-h-screen bg-background grid-pattern">
        <AppNavbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <FlaskConical className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold font-display text-foreground mb-2">No Analysis Found</h2>
          <p className="text-muted-foreground mb-4">Run a risk analysis first to use the simulator.</p>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const scoreDiff = simResult ? simResult.overallScore - result.overallScore : 0;
  const topMarketLabel = startupBenchmarks.find(b => b.domain === input.domain)?.topMarkets[0] || "Best Market";

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <AppNavbar />
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h2 className="text-2xl md:text-3xl font-extrabold font-display text-gradient mb-1">
            What-if Simulator
          </h2>
          <p className="text-sm text-muted-foreground mb-6 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            Adjust parameters to reduce risk
          </p>


          {/* Weak Factors Alert */}
          {weakFactors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-risk-high/20 bg-risk-high/5 p-3 mb-6 flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-risk-high mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-mono text-risk-high font-bold">Weak areas detected</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Improve: {weakFactors.join(", ")}. Use the controls below to experiment.
                </p>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Controls */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-5">
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Scenario Controls</h3>

              {/* Domain */}
              <div className="space-y-1.5">
                <Label className="text-xs font-mono text-muted-foreground">Domain</Label>
                <Select
                  value={simInput?.domain || ""}
                  onValueChange={(v) => simInput && runSimulation({ ...simInput, domain: v })}
                >
                  <SelectTrigger className="bg-secondary/50 border-border h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {domains.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {/* Investment — Slider + Shorthand Input */}
              <div className="space-y-2">
                <Label className="text-xs font-mono text-muted-foreground">
                  Investment (USD) — supports 500k, 2.5M, etc.
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    value={investmentText}
                    onChange={(e) => handleInvestmentTextChange(e.target.value)}
                    className="bg-secondary/50 border-border h-9 text-sm flex-1"
                    placeholder="e.g. 500000, 5M, 2.5M"
                  />
                  <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                    {formatUSD(simInput?.investmentAmount || 0)}
                  </span>
                </div>
                <Slider
                  min={investRange.min}
                  max={investRange.max}
                  step={Math.max(1000, Math.round(investRange.max / 200))}
                  value={[simInput?.investmentAmount || 0]}
                  onValueChange={handleSliderChange}
                  className="py-1"
                />
                <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                  <span>{formatUSD(investRange.min)}</span>
                  <span>{formatUSD(investRange.max)}</span>
                </div>
              </div>

              {/* Target Market — Dynamic based on domain */}
              <div className="space-y-1.5">
                <Label className="text-xs font-mono text-muted-foreground">
                  Target Market
                  <span className="text-primary ml-1">(top markets shown first)</span>
                </Label>
                <Select
                  value={simInput?.targetMarket || ""}
                  onValueChange={(v) => simInput && runSimulation({ ...simInput, targetMarket: v })}
                >
                  <SelectTrigger className="bg-secondary/50 border-border h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {domainMarkets.map((m, i) => {
                      const bench = startupBenchmarks.find(b => b.domain === simInput?.domain);
                      const isTop = bench?.topMarkets.includes(m);
                      return (
                        <SelectItem key={m} value={m}>
                          {isTop ? `⭐ ${m}` : m}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Team Size — Increment/Decrement */}
              <div className="space-y-1.5">
                <Label className="text-xs font-mono text-muted-foreground">Team Size</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline" size="icon"
                    className="h-9 w-9"
                    onClick={() => handleTeamChange(-1)}
                    disabled={!simInput || simInput.teamSize <= 1}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <Input
                    type="number"
                    value={simInput?.teamSize || 1}
                    onChange={(e) => simInput && runSimulation({ ...simInput, teamSize: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="bg-secondary/50 border-border h-9 text-sm text-center w-20"
                    min={1}
                  />
                  <Button
                    variant="outline" size="icon"
                    className="h-9 w-9"
                    onClick={() => handleTeamChange(1)}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  {simInput && (() => {
                    const bench = startupBenchmarks.find(b => b.domain.toLowerCase() === simInput.domain.toLowerCase());
                    if (!bench) return null;
                    return (
                      <span className="text-[10px] font-mono text-muted-foreground">
                        Ideal: {bench.idealTeamSize[0]}–{bench.idealTeamSize[1]}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-border">
                <Button variant="outline" size="sm" onClick={handleReset} className="text-xs font-mono">
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset
                </Button>
                <Button size="sm" onClick={handleApply} className="text-xs font-mono bg-primary text-primary-foreground">
                  <Check className="w-3.5 h-3.5 mr-1.5" />
                  Apply Changes
                </Button>
              </div>
            </div>

            {/* Comparison */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Comparison</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-secondary/30 border border-border p-4 text-center">
                  <p className="text-[10px] font-mono text-muted-foreground uppercase mb-2">Original</p>
                  <p className="text-3xl font-bold font-mono text-foreground">{result.overallScore}</p>
                  <p className="text-xs font-mono text-muted-foreground mt-1">{result.riskLevel}</p>
                </div>

                <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-center">
                  <p className="text-[10px] font-mono text-muted-foreground uppercase mb-2">Simulated</p>
                  <p className="text-3xl font-bold font-mono text-primary">{simResult?.overallScore ?? "–"}</p>
                  <p className="text-xs font-mono text-muted-foreground mt-1">{simResult?.riskLevel ?? "–"}</p>
                </div>
              </div>

              {/* Score Diff */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={scoreDiff}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center justify-center gap-2 py-2"
                >
                  {scoreDiff > 0 ? (
                    <div className="flex items-center gap-1.5 text-risk-low">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-mono font-bold">+{scoreDiff} points</span>
                    </div>
                  ) : scoreDiff < 0 ? (
                    <div className="flex items-center gap-1.5 text-risk-high">
                      <TrendingDown className="w-4 h-4" />
                      <span className="text-sm font-mono font-bold">{scoreDiff} points</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Minus className="w-4 h-4" />
                      <span className="text-sm font-mono">No change</span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Breakdown comparison with green/red indicators */}
              {simResult && (
                <div className="space-y-3 pt-2">
                  {result.breakdown.map((orig, i) => {
                    const sim = simResult.breakdown[i];
                    const diff = sim ? sim.score - orig.score : 0;
                    const pctOrig = (orig.score / orig.maxScore) * 100;
                    const pctSim = ((sim?.score ?? 0) / orig.maxScore) * 100;
                    return (
                      <motion.div
                        key={orig.category}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono text-foreground">{orig.category}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono text-muted-foreground">{orig.score}</span>
                            <span className="text-xs text-muted-foreground">→</span>
                            <span className={`text-xs font-mono font-bold ${diff > 0 ? "text-risk-low" : diff < 0 ? "text-risk-high" : "text-foreground"}`}>
                              {sim?.score ?? "–"}
                            </span>
                            {diff !== 0 && (
                              <span className={`text-[10px] font-mono ${diff > 0 ? "text-risk-low" : "text-risk-high"}`}>
                                {diff > 0 ? `↑+${diff}` : `↓${diff}`}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="relative h-2.5 bg-secondary rounded-full overflow-hidden">
                          {/* Original bar (transparent) */}
                          <div
                            className="absolute top-0 left-0 h-full bg-muted-foreground/20 rounded-full"
                            style={{ width: `${pctOrig}%` }}
                          />
                          {/* Simulated bar */}
                          <motion.div
                            className={`absolute top-0 left-0 h-full rounded-full ${diff > 0 ? "bg-risk-low" : diff < 0 ? "bg-risk-high" : "bg-primary"}`}
                            initial={{ width: `${pctOrig}%` }}
                            animate={{ width: `${pctSim}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* AI Summary */}
          <AnimatePresence>
            {(aiSummary || summaryLoading) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-6 rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">AI Summary</h3>
                  {summaryLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{aiSummary}</p>
                <div className="mt-3 pt-3 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/ai-explanation")}
                    className="text-xs font-mono"
                  >
                    <Brain className="w-3.5 h-3.5 mr-1.5" />
                    Open AI Analysis →
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
};

export default Simulator;
