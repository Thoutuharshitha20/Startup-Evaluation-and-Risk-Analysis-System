import { useNavigate, useLocation } from "react-router-dom";
import { ShieldAlert, LogIn, LogOut, History, User, Brain, FlaskConical, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useRisk } from "@/contexts/RiskContext";
import { useToast } from "@/hooks/use-toast";

export function AppNavbar() {
  const { user, signOut, loading } = useAuth();
  const { result } = useRisk();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const handleSignOut = async () => {
    await signOut();
    toast({ title: "Signed out", description: "You've been signed out successfully." });
  };

  const navItems = [
    { path: "/", label: "Dashboard", icon: ShieldAlert, always: true },
    { path: "/simulator", label: "Simulator", icon: FlaskConical, requiresResult: true },
    { path: "/ai-explanation", label: "AI Analysis", icon: Brain, requiresResult: true },
    { path: "/ai-advisor", label: "AI Advisor", icon: MessageSquare, requiresResult: true },
    { path: "/history", label: "History", icon: History, requiresAuth: true },
  ];

  return (
    <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground font-display">SERA</h1>
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
              Startup Evaluation & Risk Analysis
            </p>
          </div>
        </button>

        <nav className="ml-4 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            if (item.requiresResult && !result) return null;
            if (item.requiresAuth && !user) return null;
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Button
                key={item.path}
                variant="ghost"
                size="sm"
                onClick={() => navigate(item.path)}
                className={`text-xs font-mono shrink-0 ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5 mr-1.5" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 shrink-0">
          {!loading && (
            user ? (
              <>
                <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary border border-border">
                  <User className="w-3 h-3 text-primary" />
                  <span className="text-xs font-mono text-muted-foreground truncate max-w-[120px]">
                    {user.email}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="text-muted-foreground hover:text-destructive text-xs font-mono"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/auth")}
                className="text-primary hover:text-primary/80 text-xs font-mono"
              >
                <LogIn className="w-3.5 h-3.5 mr-1.5" />
                Sign In
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
