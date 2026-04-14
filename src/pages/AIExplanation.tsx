import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, ArrowLeft, RefreshCw, Loader2, Lightbulb, BarChart3, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRisk } from "@/contexts/RiskContext";
import { streamAI } from "@/lib/aiStream";
import { AppNavbar } from "@/components/AppNavbar";

interface AnalysisData {
  reasons: string[];
  recommendations: string[];
}

const AIExplanation = () => {
  const { result, input } = useRisk();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateAnalysis = () => {
    if (!result || !input) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    const context = {
      input,
      overallScore: result.overallScore,
      riskLevel: result.riskLevel,
      breakdown: result.breakdown,
      riskFactors: result.riskFactors,
      suggestions: result.suggestions,
      benchmark: {
        domain: result.benchmark.domain,
        avgInvestment: result.benchmark.avgInvestment,
        idealTeamSize: result.benchmark.idealTeamSize,
        avgSuccessRate: result.benchmark.avgSuccessRate,
        sampleSize: result.benchmark.sampleSize,
        topMarkets: result.benchmark.topMarkets,
      },
    };

    let text = "";
    streamAI({
      messages: [
        {
          role: "user",
          content: `Analyze this startup: domain=${input.domain}, investment=$${input.investmentAmount}, team=${input.teamSize}, market=${input.targetMarket}, score=${result.overallScore}/100 (${result.riskLevel}).

Respond ONLY in this exact JSON format, no markdown, no code fences:
{"reasons":["reason 1","reason 2","reason 3"],"recommendations":["recommendation 1","recommendation 2","recommendation 3"]}

reasons: 2-4 concise bullet points explaining WHY the risk is ${result.riskLevel}. Reference actual numbers.
recommendations: 2-3 actionable suggestions to improve the score. Be specific with numbers.`,
        },
      ],
      mode: "explanation",
      context,
      onDelta: (chunk) => {
        text += chunk;
      },
      onDone: () => {
        try {
          // Try to extract JSON from the response
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            setAnalysis({
              reasons: parsed.reasons || [],
              recommendations: parsed.recommendations || [],
            });
          } else {
            // Fallback: use text as single reason
            setAnalysis({
              reasons: [text.trim()],
              recommendations: result.suggestions || [],
            });
          }
        } catch {
          setAnalysis({
            reasons: [text.trim()],
            recommendations: result.suggestions || [],
          });
        }
        setLoading(false);
      },
      onError: (err) => {
        setError(err);
        setLoading(false);
      },
    });
  };

  useEffect(() => {
    if (result && input) generateAnalysis();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!result || !input) {
    return (
      <div className="min-h-screen bg-background grid-pattern">
        <AppNavbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold font-display text-foreground mb-2">No Analysis Found</h2>
          <p className="text-muted-foreground mb-4">Run a risk analysis first to get AI insights.</p>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const riskWord = result.riskLevel.replace(" Risk", "").toLowerCase();

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <AppNavbar />
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold font-display text-gradient">
                AI Analysis
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Detailed analysis for your {riskWord} risk startup
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={generateAnalysis}
              disabled={loading}
              className="text-xs font-mono"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
              Regenerate
            </Button>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 mb-6">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {loading && !analysis && (
            <div className="rounded-xl border border-border bg-card p-8 flex items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-mono">Analyzing your startup data...</span>
            </div>
          )}

          {analysis && (
            <div className="space-y-5">
              {/* Section 1: Why This Risk Level */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">
                    Why This Risk Level?
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {analysis.reasons.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span className="text-sm text-muted-foreground leading-relaxed">{reason}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Section 2: Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">
                    Recommendations
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-risk-low shrink-0" />
                      <span className="text-sm text-muted-foreground leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Section 3: Risk Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-foreground">
                    Risk Breakdown
                  </h3>
                </div>
                <div className="space-y-4">
                  {result.breakdown.map((item, i) => {
                    const pct = Math.round((item.score / item.maxScore) * 100);
                    return (
                      <motion.div
                        key={item.category}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.08 }}
                        className="space-y-1.5"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono text-foreground">{item.category}</span>
                          <span className={`text-xs font-mono font-bold ${
                            pct >= 70 ? "text-risk-low" : pct >= 40 ? "text-yellow-400" : "text-risk-high"
                          }`}>
                            {pct}%
                          </span>
                        </div>
                        <Progress value={pct} className="h-2" />
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default AIExplanation;
