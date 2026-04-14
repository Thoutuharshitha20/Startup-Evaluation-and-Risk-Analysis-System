import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Trash2, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HistoryEntry {
  id: string;
  domain: string;
  investment_amount: number;
  target_market: string;
  team_size: number;
  overall_score: number;
  risk_level: string;
  breakdown: any;
  suggestions: any;
  risk_factors: any;
  created_at: string;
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
    case "Low Risk": return "border-risk-low/30";
    case "Moderate Risk": return "border-risk-moderate/30";
    case "High Risk": return "border-risk-high/30";
    case "Critical Risk": return "border-risk-critical/30";
    default: return "border-border";
  }
}

export default function History() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/auth"); return; }
    fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from("evaluation_history")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setHistory(data || []);
    }
    setLoading(false);
  };

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from("evaluation_history").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setHistory((h) => h.filter((e) => e.id !== id));
      toast({ title: "Deleted", description: "Analysis removed from history." });
    }
  };

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-foreground font-display">SERA</h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Analysis History</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>

        <h2 className="text-2xl font-bold font-display text-gradient mb-6">Your Analysis History</h2>

        {loading ? (
          <p className="text-muted-foreground text-center py-12">Loading...</p>
        ) : history.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-border bg-card">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No analyses yet. Run your first evaluation!</p>
            <Button onClick={() => navigate("/")} className="mt-4 bg-primary text-primary-foreground">
              Start Analysis
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((entry) => (
              <div key={entry.id} className={`rounded-xl border bg-card p-5 ${getRiskBg(entry.risk_level)}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-bold font-display text-foreground">{entry.domain}</span>
                      <span className={`text-sm font-mono font-bold ${getRiskColor(entry.risk_level)}`}>
                        {entry.overall_score}/100
                      </span>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold ${getRiskColor(entry.risk_level)} bg-secondary`}>
                      {entry.risk_level}
                    </span>
                    <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                      <div>
                        <span className="text-muted-foreground text-xs font-mono">Investment</span>
                        <p className="text-foreground font-medium">${Number(entry.investment_amount).toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs font-mono">Market</span>
                        <p className="text-foreground font-medium">{entry.target_market}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs font-mono">Team</span>
                        <p className="text-foreground font-medium">{entry.team_size} members</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3 font-mono">
                      {new Date(entry.created_at).toLocaleDateString()} at {new Date(entry.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteEntry(entry.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
