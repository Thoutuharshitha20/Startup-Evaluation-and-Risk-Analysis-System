import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquare, ArrowLeft, Send, Loader2, Bot, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRisk } from "@/contexts/RiskContext";
import { streamAI } from "@/lib/aiStream";
import { AppNavbar } from "@/components/AppNavbar";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const AIAdvisor = () => {
  const { result, input } = useRisk();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  if (!result || !input) {
    return (
      <div className="min-h-screen bg-background grid-pattern">
        <AppNavbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold font-display text-foreground mb-2">No Analysis Found</h2>
          <p className="text-muted-foreground mb-4">Run a risk analysis first to chat with the AI advisor.</p>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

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

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    const userMsg: Msg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText("");
    setIsLoading(true);

    let assistantText = "";
    const updateAssistant = (chunk: string) => {
      assistantText += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantText } : m));
        }
        return [...prev, { role: "assistant", content: assistantText }];
      });
    };

    await streamAI({
      messages: newMessages,
      mode: "advisor",
      context,
      onDelta: updateAssistant,
      onDone: () => setIsLoading(false),
      onError: (err) => {
        setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err}` }]);
        setIsLoading(false);
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "What are my startup's biggest strengths?",
    "How can I reduce my risk score?",
    "What funding strategy do you recommend?",
    "Should I pivot my target market?",
  ];

  return (
    <div className="min-h-screen bg-background grid-pattern flex flex-col">
      <AppNavbar />
      <main className="flex-1 flex flex-col container mx-auto px-4 py-4 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="mb-4">
            <h2 className="text-2xl font-extrabold font-display text-gradient">
              AI Startup Advisor
            </h2>
            <p className="text-sm text-muted-foreground">
              Chat with your AI advisor about your {input.domain} startup
            </p>
          </div>

          {/* Chat messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto rounded-xl border border-border bg-card p-4 space-y-4 mb-4 min-h-[300px] max-h-[calc(100vh-320px)]">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <Bot className="w-10 h-10 text-primary/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-4">
                  Ask me anything about your startup risk profile!
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => { setInputText(q); }}
                      className="px-3 py-1.5 rounded-full bg-secondary border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/50 border border-border text-foreground"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-p:text-foreground/90 prose-li:text-foreground/90 prose-strong:text-primary prose-headings:text-foreground">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 mt-1">
                    <UserIcon className="w-4 h-4 text-accent" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-secondary/50 border border-border rounded-xl px-4 py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your startup..."
              className="bg-card border-border h-11"
              disabled={isLoading}
            />
            <Button
              onClick={handleSend}
              disabled={isLoading || !inputText.trim()}
              className="h-11 px-4 bg-primary text-primary-foreground"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default AIAdvisor;
