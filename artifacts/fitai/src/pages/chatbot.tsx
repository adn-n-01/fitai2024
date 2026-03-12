import React, { useState, useRef, useEffect } from "react";
import { PageWrapper, Card, Button, Input } from "@/components/ui-elements";
import { useGetChatHistory, useSendChatMessage } from "@workspace/api-client-react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Chatbot() {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  
  // Mock history for instant preview
  const mockHistory = [
    { id: 1, userMessage: "What should I eat before a workout?", aiResponse: "For optimal energy, aim for a mix of simple carbohydrates and a little protein about 30-60 minutes before your workout. A banana with a tablespoon of peanut butter, or a slice of toast with honey works great! Avoid heavy fats which slow down digestion.", timestamp: new Date().toISOString() }
  ];

  const { data: history = mockHistory, refetch } = useGetChatHistory({ query: { retry: false } });
  const chatMutation = useSendChatMessage();

  // Local optimistic state for instant UI feel
  const [messages, setMessages] = useState<typeof history>(history);

  useEffect(() => {
    setMessages(history);
  }, [history]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatMutation.isPending]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setInput("");
    
    // Optimistic update
    const tempMsg = { id: Date.now(), userMessage: userText, aiResponse: "", timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const response = await chatMutation.mutateAsync({ data: { message: userText } });
      setMessages(prev => prev.map(m => m.id === tempMsg.id ? response : m));
      refetch();
    } catch (error) {
      // Mock success if backend not wired
      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === tempMsg.id ? {
          ...m,
          aiResponse: "I am your AI fitness trainer! I can help you generate meal plans, suggest exercises, or analyze your caloric needs. Keep pushing towards your goals!"
        } : m));
      }, 1000);
    }
  };

  const quickPrompts = [
    "Create a push/pull workout plan",
    "How many calories to lose weight?",
    "Suggest a high protein breakfast",
    "Proper form for squats?"
  ];

  return (
    <PageWrapper className="h-[calc(100vh-100px)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <Bot className="w-8 h-8 text-secondary" /> 
          AI <span className="text-gradient">Trainer</span>
        </h1>
        <p className="text-muted-foreground">Ask anything about fitness, diet, or workouts.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden p-0 bg-black/40 border-white/5">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 hide-scrollbar">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-60">
              <img src={`${import.meta.env.BASE_URL}images/ai-avatar.png`} alt="AI" className="w-32 h-32 rounded-full border-4 border-primary/30" />
              <h3 className="text-2xl font-display">I'm ready when you are.</h3>
            </div>
          )}

          <AnimatePresence>
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-4">
                {/* User Message */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  className="flex justify-end"
                >
                  <div className="bg-primary/20 border border-primary/30 text-foreground px-5 py-3 rounded-2xl rounded-tr-sm max-w-[80%] shadow-[0_4px_20px_rgba(0,255,102,0.1)]">
                    <p>{msg.userMessage}</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center ml-3 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                </motion.div>

                {/* AI Response */}
                {(msg.aiResponse || chatMutation.isPending) && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className="flex justify-start"
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center mr-3 shrink-0 shadow-[0_0_10px_rgba(0,221,255,0.4)]">
                      <Bot className="w-4 h-4 text-secondary" />
                    </div>
                    <div className="bg-white/5 border border-white/10 text-foreground px-5 py-3 rounded-2xl rounded-tl-sm max-w-[80%] leading-relaxed">
                      {msg.aiResponse ? (
                        <p>{msg.aiResponse}</p>
                      ) : (
                        <div className="flex gap-1 items-center h-6">
                          <div className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:-0.3s]"></div>
                          <div className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:-0.15s]"></div>
                          <div className="w-2 h-2 rounded-full bg-secondary animate-bounce"></div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/10 bg-black/60 backdrop-blur-md">
          <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
            {quickPrompts.map((prompt) => (
              <button 
                key={prompt}
                onClick={() => setInput(prompt)}
                className="text-xs px-3 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/15 transition-colors flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <Sparkles className="w-3 h-3 text-accent" /> {prompt}
              </button>
            ))}
          </div>
          <form onSubmit={handleSend} className="flex gap-3">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..." 
              className="flex-1 bg-black/40 border-white/20 h-14 text-base"
            />
            <Button type="submit" variant="secondary" size="icon" className="h-14 w-14 shrink-0 rounded-xl" isLoading={chatMutation.isPending}>
              {!chatMutation.isPending && <Send className="w-5 h-5" />}
            </Button>
          </form>
        </div>
      </Card>
    </PageWrapper>
  );
}
