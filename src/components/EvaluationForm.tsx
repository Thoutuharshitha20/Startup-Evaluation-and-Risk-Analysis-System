import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { domains, targetMarkets } from "@/data/startupBenchmarks";
import { type RiskInput } from "@/lib/riskEngine";
import { Zap, Users, Globe, DollarSign, IndianRupee } from "lucide-react";

const INR_TO_USD = 0.012; // approximate conversion rate

function parseShorthand(value: string): number {
  const trimmed = value.trim().toLowerCase();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(k|m|b|cr|l)?$/);
  if (!match) return parseFloat(value) || 0;
  const num = parseFloat(match[1]);
  const suffix = match[2];
  switch (suffix) {
    case 'k': return num * 1_000;
    case 'l': return num * 1_00_000;
    case 'm': return num * 1_000_000;
    case 'cr': return num * 1_00_00_000;
    case 'b': return num * 1_000_000_000;
    default: return num;
  }
}

function formatPreview(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K`;
  return value.toLocaleString();
}

interface Props {
  onSubmit: (input: RiskInput) => void;
}

export function EvaluationForm({ onSubmit }: Props) {
  const [domain, setDomain] = useState("");
  const [investment, setInvestment] = useState("");
  const [market, setMarket] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain || !investment || !market || !teamSize) return;
    const rawAmount = parseShorthand(investment);
    const investmentUSD = currency === "INR" ? rawAmount * INR_TO_USD : rawAmount;
    onSubmit({
      domain,
      investmentAmount: investmentUSD,
      targetMarket: market,
      teamSize: parseInt(teamSize),
    });
  };

  const parsedAmount = parseShorthand(investment);
  const isValid = domain && investment && market && teamSize && parsedAmount > 0 && parseInt(teamSize) > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Domain */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-primary" />
            Startup Domain
          </Label>
          <Select value={domain} onValueChange={setDomain}>
            <SelectTrigger className="bg-card border-border h-11">
              <SelectValue placeholder="Select domain" />
            </SelectTrigger>
            <SelectContent>
              {domains.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Investment */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground flex items-center gap-2">
            {currency === "INR" ? <IndianRupee className="w-3.5 h-3.5 text-accent" /> : <DollarSign className="w-3.5 h-3.5 text-accent" />}
            Investment Amount
          </Label>
          <div className="flex gap-2">
            <Select value={currency} onValueChange={(v) => setCurrency(v as "USD" | "INR")}>
              <SelectTrigger className="bg-card border-border h-11 w-24 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">$ USD</SelectItem>
                <SelectItem value="INR">₹ INR</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="text"
              placeholder={currency === "USD" ? "e.g. 5m or 500000" : "e.g. 5cr or 4000000"}
              value={investment}
              onChange={(e) => setInvestment(e.target.value)}
              className="bg-card border-border h-11"
            />
          </div>
          {investment && parsedAmount > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              = {currency === "INR" ? "₹" : "$"}{formatPreview(parsedAmount)}
              {currency === "INR" && ` (~$${formatPreview(parsedAmount * INR_TO_USD)})`}
            </p>
          )}
        </div>

        {/* Target Market */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-primary" />
            Target Market
          </Label>
          <Select value={market} onValueChange={setMarket}>
            <SelectTrigger className="bg-card border-border h-11">
              <SelectValue placeholder="Select market" />
            </SelectTrigger>
            <SelectContent>
              {targetMarkets.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Team Size */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-accent" />
            Team Size
          </Label>
          <Input
            type="number"
            placeholder="e.g. 8"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            className="bg-card border-border h-11"
            min={1}
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={!isValid}
        className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 glow-primary transition-all duration-300"
      >
        <ShieldIcon className="w-5 h-5 mr-2" />
        Analyze Risk Profile
      </Button>
    </form>
  );
}

function ShieldIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
