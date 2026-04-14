import { createContext, useContext, useState, type ReactNode } from "react";
import { type RiskResult, type RiskInput } from "@/lib/riskEngine";

interface RiskContextType {
  result: RiskResult | null;
  input: RiskInput | null;
  setResult: (result: RiskResult | null) => void;
  setInput: (input: RiskInput | null) => void;
}

const RiskContext = createContext<RiskContextType | undefined>(undefined);

export function RiskProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<RiskResult | null>(null);
  const [input, setInput] = useState<RiskInput | null>(null);

  return (
    <RiskContext.Provider value={{ result, input, setResult, setInput }}>
      {children}
    </RiskContext.Provider>
  );
}

export function useRisk() {
  const context = useContext(RiskContext);
  if (!context) throw new Error("useRisk must be used within RiskProvider");
  return context;
}
