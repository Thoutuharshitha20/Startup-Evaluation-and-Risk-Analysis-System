import { motion, AnimatePresence } from "framer-motion";
import { EvaluationForm } from "@/components/EvaluationForm";
import { RiskDashboard } from "@/components/RiskDashboard";
import { type RiskInput, evaluateRisk } from "@/lib/riskEngine";
import { LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRisk } from "@/contexts/RiskContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { AppNavbar } from "@/components/AppNavbar";

const Index = () => {
  const { result, setResult, setInput } = useRisk();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleEvaluate = async (input: RiskInput) => {
    const res = evaluateRisk(input);
    setResult(res);
    setInput(input);

    if (user) {
      const { error } = await supabase.from("evaluation_history").insert({
        user_id: user.id,
        domain: input.domain,
        investment_amount: input.investmentAmount,
        target_market: input.targetMarket,
        team_size: input.teamSize,
        overall_score: res.overallScore,
        risk_level: res.riskLevel,
        breakdown: res.breakdown as any,
        suggestions: res.suggestions as any,
        risk_factors: res.riskFactors as any,
        benchmark_data: res.benchmark as any,
      });
      if (error) {
        console.error("Failed to save:", error);
      } else {
        toast({ title: "Saved!", description: "Analysis saved to your history." });
      }
    }
  };

  const handleReset = () => {
    setResult(null);
    setInput(null);
  };

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <AppNavbar />

      <main className="container mx-auto px-4 py-8">
        {!user && (
          <div className="mb-6 rounded-lg border border-accent/30 bg-accent/5 p-3 text-center">
            <p className="text-sm text-accent">
              <LogIn className="w-3.5 h-3.5 inline mr-1.5" />
              <button onClick={() => navigate("/auth")} className="underline font-medium hover:text-accent/80">
                Sign in
              </button>{" "}
              to save your analyses and view history.
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                  <h2 className="text-3xl md:text-4xl font-extrabold font-display mb-3 text-gradient">
                    Evaluate Your Startup Risk
                  </h2>
                  <p className="text-muted-foreground max-w-lg mx-auto">
                    Enter your startup details below. Our analysis engine benchmarks your venture against industry data to assess risk levels and provide actionable insights.
                  </p>
                </div>
                <EvaluationForm onSubmit={handleEvaluate} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <RiskDashboard result={result} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;
