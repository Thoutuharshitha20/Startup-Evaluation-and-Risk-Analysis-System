import { useNavigate } from "react-router-dom";
import { type RiskResult } from "@/lib/riskEngine";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertTriangle, CheckCircle, TrendingUp, Lightbulb, BarChart3, Target, Brain, FlaskConical, MessageSquare } from "lucide-react";

interface Props {
  result: RiskResult;
  onReset: () => void;
}

function getRiskColor(level: string) {
  switch (level) {
    case "Low Risk": return "text-risk-low";
    case "Moderate Risk": return "text-risk-moderate";
    case "High Risk": return "text-risk-high";
    case "Critical Risk": return "text-risk-critical";
    default: return "text-foreground";
  }
}

function getRiskBg(level: string) {
  switch (level) {
    case "Low Risk": return "bg-risk-low/10 border-risk-low/30";
    case "Moderate Risk": return "bg-risk-moderate/10 border-risk-moderate/30";
    case "High Risk": return "bg-risk-high/10 border-risk-high/30";
    case "Critical Risk": return "bg-risk-critical/10 border-risk-critical/30";
    default: return "bg-muted border-border";
  }
}

function getGlow(level: string) {
  switch (level) {
    case "Low Risk": return "glow-risk-low";
    case "Moderate Risk": return "glow-risk-moderate";
    case "High Risk": return "glow-risk-high";
    case "Critical Risk": return "glow-risk-critical";
    default: return "";
  }
}

function ScoreBar({ score, maxScore, label }: { score: number; maxScore: number; label: string }) {
  const pct = (score / maxScore) * 100;
  const color = pct >= 75 ? "bg-risk-low" : pct >= 50 ? "bg-risk-moderate" : pct >= 30 ? "bg-risk-high" : "bg-risk-critical";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm text-foreground font-medium">{label}</span>
        <span className="text-xs font-mono text-muted-foreground">{score}/{maxScore}</span>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function RiskDashboard({ result, onReset }: Props) {
  const navigate = useNavigate();
  const riskWord = result.riskLevel.replace(" Risk", "").toLowerCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" onClick={onReset} className="text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4 mr-2" />
        New Analysis
      </Button>

      {/* Score Hero */}
      <div className={`rounded-xl border p-6 md:p-8 ${getRiskBg(result.riskLevel)} ${getGlow(result.riskLevel)} transition-all`}>
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Score Circle */}
          <div className="relative w-32 h-32 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--secondary))" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(result.overallScore / 100) * 327} 327`}
                className={getRiskColor(result.riskLevel)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold font-mono ${getRiskColor(result.riskLevel)}`}>
                {result.overallScore}
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">/100</span>
            </div>
          </div>

          <div className="text-center md:text-left">
            <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-1">Risk Assessment</p>
            <h2 className={`text-2xl md:text-3xl font-bold font-display ${getRiskColor(result.riskLevel)}`}>
              {result.riskLevel}
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">
              Your {result.benchmark.domain} startup scored {result.overallScore}/100. 
              {result.overallScore >= 75
                ? " Strong fundamentals detected across all metrics."
                : result.overallScore >= 55
                ? " Solid foundation with room for strategic improvements."
                : " Significant risk factors identified. Review recommendations below."}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={() => navigate("/simulator")}
          className="h-12 justify-start gap-3 border-accent/20 hover:bg-accent/5 hover:border-accent/40"
        >
          <FlaskConical className="w-5 h-5 text-accent" />
          <span className="text-sm font-mono">What-If Simulator</span>
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate("/ai-advisor")}
          className="h-12 justify-start gap-3 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
        >
          <MessageSquare className="w-5 h-5 text-primary" />
          <span className="text-sm font-mono">AI Startup Advisor</span>
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Score Breakdown */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Score Breakdown</h3>
          </div>
          {result.breakdown.map((b) => (
            <div key={b.category} className="space-y-1">
              <ScoreBar score={b.score} maxScore={b.maxScore} label={b.category} />
              <p className="text-xs text-muted-foreground pl-1">{b.detail}</p>
            </div>
          ))}
        </div>

        {/* Risk Factors */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-risk-high" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Key Risk Factors</h3>
          </div>
          <div className="space-y-2">
            {result.riskFactors.map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <Target className="w-4 h-4 text-risk-high mt-0.5 flex-shrink-0" />
                <span className="text-sm text-foreground">{f}</span>
              </div>
            ))}
          </div>

          {/* Benchmark stats */}
          <div className="border-t border-border pt-3 mt-3 grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-lg bg-secondary/30">
              <p className="text-lg font-bold font-mono text-primary">{(result.benchmark.avgSuccessRate * 100).toFixed(0)}%</p>
              <p className="text-[10px] font-mono text-muted-foreground uppercase">Success Rate</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-secondary/30">
              <p className="text-lg font-bold font-mono text-accent">{(result.benchmark.growthPotential * 100).toFixed(0)}%</p>
              <p className="text-[10px] font-mono text-muted-foreground uppercase">Growth Potential</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-secondary/30">
              <p className="text-lg font-bold font-mono text-primary">{result.benchmark.sampleSize}</p>
              <p className="text-[10px] font-mono text-muted-foreground uppercase">Dataset Startups</p>
            </div>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Strategic Recommendations</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {result.suggestions.map((s, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-secondary/30 border border-border/50">
              <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="text-sm text-foreground">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Market Info */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">Top Markets for {result.benchmark.domain}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {result.benchmark.topMarkets.map((m) => (
            <span key={m} className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary">
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
