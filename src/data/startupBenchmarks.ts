// Auto-generated from startup_cleaned.csv dataset (2,822 startups)
export interface StartupBenchmark {
  domain: string;
  sampleSize: number;
  avgInvestment: number; // in USD
  medianInvestment: number; // in USD
  avgSuccessRate: number;
  idealTeamSize: [number, number];
  marketSaturation: number;
  growthPotential: number;
  topMarkets: string[];
  competitionLevel: number;
  riskFactors: string[];
  suggestions: string[];
}

// Risk factors and suggestions per domain
const domainMeta: Record<string, { riskFactors: string[]; suggestions: string[] }> = {
  "Consumer Internet": {
    riskFactors: ["Extreme competition", "User acquisition cost", "Low switching costs", "Monetization challenges"],
    suggestions: ["Focus on a niche vertical for differentiation", "Build strong network effects early", "Prioritize retention over acquisition", "Explore subscription models"],
  },
  "Technology": {
    riskFactors: ["Rapid tech obsolescence", "Talent acquisition", "High R&D costs", "Market timing"],
    suggestions: ["Build a strong IP moat", "Invest in developer community", "Focus on enterprise clients for stable revenue", "Stay lean and iterate fast"],
  },
  "E-Commerce": {
    riskFactors: ["Thin margins", "Supply chain complexity", "Customer acquisition cost", "Intense competition"],
    suggestions: ["Find a niche vertical rather than competing broadly", "Build direct-to-consumer brand loyalty", "Optimize logistics and fulfillment", "Use social commerce strategies"],
  },
  "Healthcare": {
    riskFactors: ["Regulatory compliance", "Long approval cycles", "Data privacy concerns", "Clinical validation"],
    suggestions: ["Engage regulatory bodies early", "Build HIPAA/data-compliant infrastructure", "Partner with hospitals for validation", "Focus on telemedicine opportunities"],
  },
  "Finance": {
    riskFactors: ["Regulatory hurdles", "Trust building", "Security requirements", "Market volatility"],
    suggestions: ["Obtain necessary licenses early", "Invest heavily in security infrastructure", "Build partnerships with established banks", "Focus on underserved segments"],
  },
  "EdTech": {
    riskFactors: ["Low willingness to pay", "Content quality", "User retention", "Competition from free platforms"],
    suggestions: ["Adopt freemium with premium certifications", "Use gamification for engagement", "Partner with universities for credibility", "Focus on mobile-first for emerging markets"],
  },
  "Logistics": {
    riskFactors: ["Capital requirements", "Operational complexity", "Fuel cost volatility", "Last-mile challenges"],
    suggestions: ["Use route optimization AI", "Start with a specific region", "Build real-time tracking tools", "Partner with existing logistics networks"],
  },
  "FoodTech": {
    riskFactors: ["Perishability", "Thin margins", "Logistics complexity", "Consumer behavior shifts"],
    suggestions: ["Focus on sustainable alternatives", "Build efficient cold-chain logistics", "Use subscription models for predictable revenue", "Leverage social media for branding"],
  },
  "FinTech": {
    riskFactors: ["Regulatory compliance", "Security breaches", "Customer acquisition cost", "Market saturation"],
    suggestions: ["Focus on regulatory compliance early", "Invest in cybersecurity infrastructure", "Target underserved markets", "Build bank partnerships"],
  },
  "Transportation": {
    riskFactors: ["Capital intensity", "Regulatory challenges", "Operational costs", "Safety concerns"],
    suggestions: ["Leverage EV and green transport trends", "Start with specific corridors", "Build technology-enabled fleet management", "Partner with government initiatives"],
  },
  "SaaS": {
    riskFactors: ["Churn rate", "Long sales cycles", "Feature parity with incumbents", "Pricing pressure"],
    suggestions: ["Focus on reducing churn with customer success", "Build integrations with popular platforms", "Use product-led growth strategies", "Offer transparent value-based pricing"],
  },
  "PropTech": {
    riskFactors: ["Market cyclicality", "Regulatory complexity", "Adoption resistance", "Capital intensity"],
    suggestions: ["Digitize specific real estate pain points", "Build property management tools", "Target commercial real estate", "Use VR/AR for virtual tours"],
  },
  "B2B": {
    riskFactors: ["Long sales cycles", "Key account dependency", "Integration complexity", "Enterprise requirements"],
    suggestions: ["Build strong sales playbooks", "Focus on ROI-driven value propositions", "Invest in customer success early", "Build integration marketplace"],
  },
  "Automotive": {
    riskFactors: ["Capital intensity", "Regulatory compliance", "Supply chain dependency", "Technology risk"],
    suggestions: ["Focus on EV/connected car opportunities", "Build partnerships with OEMs", "Leverage aftermarket services", "Start with software layer"],
  },
  "Gaming": {
    riskFactors: ["Hit-driven market", "High development costs", "Player retention", "Platform dependency"],
    suggestions: ["Focus on live-service models", "Build community through beta testing", "Consider cross-platform from start", "Use analytics for engagement optimization"],
  },
};

const defaultMeta = {
  riskFactors: ["Market competition", "Funding challenges", "Team scaling", "Product-market fit"],
  suggestions: ["Validate product-market fit early", "Focus on unit economics", "Build a strong founding team", "Seek strategic partnerships"],
};

export const startupBenchmarks: StartupBenchmark[] = [
  { domain: "Consumer Internet", sampleSize: 930, avgInvestment: 73267, medianInvestment: 17820, avgSuccessRate: 0.15, idealTeamSize: [3, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India", "Southeast Asia", "Europe"], competitionLevel: 1.0, ...(domainMeta["Consumer Internet"] || defaultMeta) },
  { domain: "Technology", sampleSize: 492, avgInvestment: 60502, medianInvestment: 17820, avgSuccessRate: 0.16, idealTeamSize: [3, 9], marketSaturation: 0.94, growthPotential: 0.63, topMarkets: ["India", "Southeast Asia", "North America"], competitionLevel: 0.98, ...(domainMeta["Technology"] || defaultMeta) },
  { domain: "E-Commerce", sampleSize: 296, avgInvestment: 281214, medianInvestment: 17820, avgSuccessRate: 0.16, idealTeamSize: [3, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India", "Southeast Asia"], competitionLevel: 1.0, ...(domainMeta["E-Commerce"] || defaultMeta) },
  { domain: "Healthcare", sampleSize: 78, avgInvestment: 121720, medianInvestment: 17820, avgSuccessRate: 0.18, idealTeamSize: [3, 10], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India", "North America"], competitionLevel: 1.0, ...(domainMeta["Healthcare"] || defaultMeta) },
  { domain: "Finance", sampleSize: 58, avgInvestment: 234423, medianInvestment: 59400, avgSuccessRate: 0.18, idealTeamSize: [3, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India"], competitionLevel: 1.0, ...(domainMeta["Finance"] || defaultMeta) },
  { domain: "EdTech", sampleSize: 47, avgInvestment: 69046, medianInvestment: 17820, avgSuccessRate: 0.19, idealTeamSize: [3, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India"], competitionLevel: 1.0, ...(domainMeta["EdTech"] || defaultMeta) },
  { domain: "Logistics", sampleSize: 37, avgInvestment: 78538, medianInvestment: 19800, avgSuccessRate: 0.33, idealTeamSize: [2, 9], marketSaturation: 0.21, growthPotential: 0.95, topMarkets: ["India"], competitionLevel: 0.14, ...(domainMeta["Logistics"] || defaultMeta) },
  { domain: "FoodTech", sampleSize: 34, avgInvestment: 62010, medianInvestment: 17820, avgSuccessRate: 0.21, idealTeamSize: [3, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India"], competitionLevel: 1.0, ...(domainMeta["FoodTech"] || defaultMeta) },
  { domain: "FinTech", sampleSize: 18, avgInvestment: 753531, medianInvestment: 49500, avgSuccessRate: 0.27, idealTeamSize: [2, 9], marketSaturation: 0.90, growthPotential: 0.65, topMarkets: ["India", "North America"], competitionLevel: 0.94, ...(domainMeta["FinTech"] || defaultMeta) },
  { domain: "Transportation", sampleSize: 10, avgInvestment: 4310195, medianInvestment: 49500, avgSuccessRate: 0.35, idealTeamSize: [4, 9], marketSaturation: 0.27, growthPotential: 0.95, topMarkets: ["India"], competitionLevel: 0.2, ...(domainMeta["Transportation"] || defaultMeta) },
  { domain: "SaaS", sampleSize: 6, avgInvestment: 514800, medianInvestment: 495000, avgSuccessRate: 0.35, idealTeamSize: [5, 8], marketSaturation: 0.38, growthPotential: 0.91, topMarkets: ["India", "North America"], competitionLevel: 0.33, ...(domainMeta["SaaS"] || defaultMeta) },
  { domain: "PropTech", sampleSize: 6, avgInvestment: 57585, medianInvestment: 24750, avgSuccessRate: 0.35, idealTeamSize: [3, 10], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India"], competitionLevel: 1.0, ...(domainMeta["PropTech"] || defaultMeta) },
  { domain: "B2B", sampleSize: 5, avgInvestment: 1173546, medianInvestment: 19800, avgSuccessRate: 0.35, idealTeamSize: [3, 9], marketSaturation: 0.61, growthPotential: 0.80, topMarkets: ["India"], competitionLevel: 0.6, ...(domainMeta["B2B"] || defaultMeta) },
  { domain: "Automotive", sampleSize: 4, avgInvestment: 497475, medianInvestment: 504900, avgSuccessRate: 0.35, idealTeamSize: [2, 9], marketSaturation: 0.95, growthPotential: 0.62, topMarkets: ["India", "North America"], competitionLevel: 1.0, ...(domainMeta["Automotive"] || defaultMeta) },
  { domain: "Gaming", sampleSize: 3, avgInvestment: 170940, medianInvestment: 12870, avgSuccessRate: 0.35, idealTeamSize: [4, 9], marketSaturation: 0.38, growthPotential: 0.91, topMarkets: ["India"], competitionLevel: 0.33, ...(domainMeta["Gaming"] || defaultMeta) },
];

export const targetMarkets = [
  "India",
  "USA",
  "UK",
  "Canada",
  "Germany",
  "Singapore",
  "Australia",
  "Japan",
  "Brazil",
  "UAE",
  "North America",
  "Southeast Asia",
  "Europe",
  "China",
  "Asia Pacific",
  "Africa",
  "Latin America",
  "Middle East",
  "Global",
];

// Map granular countries to region keys used in topMarkets
export const marketToRegion: Record<string, string[]> = {
  "USA": ["North America"],
  "Canada": ["North America"],
  "UK": ["Europe"],
  "Germany": ["Europe"],
  "Singapore": ["Southeast Asia"],
  "Australia": ["Asia Pacific"],
  "Japan": ["Asia Pacific"],
  "Brazil": ["Latin America"],
  "UAE": ["Middle East"],
  "India": ["India"],
  "China": ["China"],
  "North America": ["North America"],
  "Southeast Asia": ["Southeast Asia"],
  "Europe": ["Europe"],
  "Asia Pacific": ["Asia Pacific"],
  "Africa": ["Africa"],
  "Latin America": ["Latin America"],
  "Middle East": ["Middle East"],
  "Global": ["Global"],
};

export const domains = startupBenchmarks.map((b) => b.domain);
