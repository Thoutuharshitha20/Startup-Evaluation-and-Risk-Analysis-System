import { startupBenchmarks, marketToRegion, type StartupBenchmark } from "@/data/startupBenchmarks";

export interface RiskInput {
  domain: string;
  investmentAmount: number; // in USD
  targetMarket: string;
  teamSize: number;
}

export type RiskLevel = "Low Risk" | "Moderate Risk" | "High Risk" | "Critical Risk";

export interface RiskBreakdown {
  category: string;
  score: number;
  maxScore: number;
  detail: string;
}

export interface RiskResult {
  overallScore: number;
  riskLevel: RiskLevel;
  breakdown: RiskBreakdown[];
  benchmark: StartupBenchmark;
  suggestions: string[];
  riskFactors: string[];
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function evaluateRisk(input: RiskInput): RiskResult {
  const benchmark = startupBenchmarks.find(
    (b) => b.domain.toLowerCase() === input.domain.toLowerCase()
  );

  if (!benchmark) {
    throw new Error(`Unknown domain: ${input.domain}`);
  }

  const breakdown: RiskBreakdown[] = [];

  // 1. Investment Adequacy (0-25) — compare against dataset average
  const investRatio = input.investmentAmount / benchmark.avgInvestment;
  let investScore: number;
  let investDetail: string;
  if (investRatio >= 0.8) {
    investScore = clamp(25 - (investRatio - 1) * 5, 5, 25);
    investDetail = investRatio >= 1
      ? `Investment meets or exceeds the ${benchmark.domain} dataset average of $${(benchmark.avgInvestment / 1e3).toFixed(0)}K (based on ${benchmark.sampleSize} startups)`
      : `Investment is ${(investRatio * 100).toFixed(0)}% of the ${benchmark.domain} average ($${(benchmark.avgInvestment / 1e3).toFixed(0)}K from ${benchmark.sampleSize} startups)`;
  } else {
    investScore = clamp(investRatio * 25, 2, 20);
    investDetail = `Significantly underfunded — only ${(investRatio * 100).toFixed(0)}% of the typical ${benchmark.domain} investment ($${(benchmark.avgInvestment / 1e3).toFixed(0)}K avg across ${benchmark.sampleSize} startups)`;
  }
  breakdown.push({ category: "Investment Adequacy", score: Math.round(investScore), maxScore: 25, detail: investDetail });

  // 2. Team Size Fit (0-25) — compare against dataset team ranges
  const [minTeam, maxTeam] = benchmark.idealTeamSize;
  let teamScore: number;
  let teamDetail: string;
  if (input.teamSize >= minTeam && input.teamSize <= maxTeam) {
    teamScore = 25;
    teamDetail = `Team size is within the ideal range (${minTeam}–${maxTeam}) based on ${benchmark.sampleSize} ${benchmark.domain} startups in the dataset`;
  } else if (input.teamSize < minTeam) {
    const ratio = input.teamSize / minTeam;
    teamScore = clamp(ratio * 25, 3, 20);
    teamDetail = `Team is undersized — ${benchmark.domain} startups in the dataset typically have ${minTeam}–${maxTeam} members`;
  } else {
    const excess = (input.teamSize - maxTeam) / maxTeam;
    teamScore = clamp(25 - excess * 20, 8, 22);
    teamDetail = `Team may be oversized for this stage — dataset range is ${minTeam}–${maxTeam} for ${benchmark.domain}`;
  }
  breakdown.push({ category: "Team Composition", score: Math.round(teamScore), maxScore: 25, detail: teamDetail });

  // 3. Market Alignment (0-25) — compare against dataset market distribution
  // Resolve granular market (e.g. "USA") to regions (e.g. ["North America"])
  const userRegions = marketToRegion[input.targetMarket] || [input.targetMarket];
  const marketMatch = benchmark.topMarkets.some(
    (m) => m === "Global" || userRegions.some((r) => r.toLowerCase() === m.toLowerCase()) || m.toLowerCase() === input.targetMarket.toLowerCase()
  );
  let marketScore: number;
  let marketDetail: string;
  if (marketMatch) {
    marketScore = 20 + (1 - benchmark.marketSaturation) * 5;
    marketDetail = `${input.targetMarket} is a top market for ${benchmark.domain} startups in the dataset (${((1 - benchmark.marketSaturation) * 100).toFixed(0)}% growth headroom)`;
  } else {
    marketScore = 8 + (1 - benchmark.marketSaturation) * 10;
    marketDetail = `${input.targetMarket} is not a primary market for ${benchmark.domain} in the dataset — top markets: ${benchmark.topMarkets.join(", ")}`;
  }
  breakdown.push({ category: "Market Alignment", score: Math.round(clamp(marketScore, 3, 25)), maxScore: 25, detail: marketDetail });

  // 4. Domain Viability (0-25) — based on dataset competition & success metrics
  const domainScore = (benchmark.avgSuccessRate * 40) + (benchmark.growthPotential * 15) + ((1 - benchmark.marketSaturation) * 10);
  const domainDetail = `${benchmark.domain} has ${(benchmark.avgSuccessRate * 100).toFixed(0)}% success rate, ${(benchmark.competitionLevel * 100).toFixed(0)}% high-competition ratio, and ${(benchmark.growthPotential * 100).toFixed(0)}% growth potential (from ${benchmark.sampleSize} startups)`;
  breakdown.push({ category: "Domain Viability", score: Math.round(clamp(domainScore, 3, 25)), maxScore: 25, detail: domainDetail });

  // Overall
  const overallScore = breakdown.reduce((sum, b) => sum + b.score, 0);

  let riskLevel: RiskLevel;
  if (overallScore >= 75) riskLevel = "Low Risk";
  else if (overallScore >= 55) riskLevel = "Moderate Risk";
  else if (overallScore >= 35) riskLevel = "High Risk";
  else riskLevel = "Critical Risk";

  // Build contextual suggestions
  const suggestions = [...benchmark.suggestions];
  if (investRatio < 0.5) {
    suggestions.unshift("Consider bootstrapping or seeking angel investment to bridge the funding gap");
  }
  if (input.teamSize < minTeam) {
    suggestions.unshift(`Expand your team to at least ${minTeam} members to cover essential ${benchmark.domain} functions`);
  }
  if (!marketMatch) {
    suggestions.unshift(`Pivot your target market to ${benchmark.topMarkets[0]} for better product-market fit based on dataset trends`);
  }

  return {
    overallScore,
    riskLevel,
    breakdown,
    benchmark,
    suggestions: suggestions.slice(0, 6),
    riskFactors: benchmark.riskFactors,
  };
}
