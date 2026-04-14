import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { RiskProvider } from "@/contexts/RiskContext";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import History from "./pages/History.tsx";
import AIExplanation from "./pages/AIExplanation.tsx";
import Simulator from "./pages/Simulator.tsx";
import AIAdvisor from "./pages/AIAdvisor.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <RiskProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/history" element={<History />} />
              <Route path="/ai-explanation" element={<AIExplanation />} />
              <Route path="/simulator" element={<Simulator />} />
              <Route path="/ai-advisor" element={<AIAdvisor />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </RiskProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
