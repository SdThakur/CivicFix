'use client';

import React, { useState } from 'react';
import { Bot, Send, User, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { assistantApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function AssistantPage() {
  const { t } = useI18n();
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am the CivicFix Municipal AI Assistant powered by Gemini. Ask me about city infrastructure reports, hotspot trends, resolution SLAs, priority triage, or municipal workload statistics.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (queryText?: string) => {
    const query = queryText || input;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);
    setError(null);

    try {
      // Query backend assistant API (Gemini function calling / DB queries)
      const res = await assistantApi.chat(query);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: res.reply || t("Analysis complete."),
        },
      ]);
    } catch (err: any) {
      setError(t("Unable to contact AI Assistant service. Ensure your GEMINI_API_KEY is configured in backend/.env."));
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'I am currently having trouble reaching the AI service. Please verify your GEMINI_API_KEY configuration.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    'What are the highest priority infrastructure problems right now?',
    'Which neighborhood has the most road hazards reported?',
    'What is the current average resolution time for potholes?',
    'How many active work orders are in the dispatch queue?',
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 glass-panel p-6 rounded-2xl border border-surface-border">
        <div className="w-12 h-12 rounded-2xl bg-md-gold-subtle border border-status-warning-border flex items-center justify-center text-content-primary">
          <Bot className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02] flex items-center gap-2">
            {t("Municipal AI Staff Assistant")}
            <span className="text-xs px-2 py-0.5 rounded-full bg-md-gold-subtle text-content-primary font-semibold border border-status-warning-border">
              {t("Live Gemini + DB Integration")}
            </span>
          </h1>
          <p className="text-content-secondary text-xs mt-0.5">
            {t("Query real-time city infrastructure data, spatial stats, and resolution metrics in plain English.")}
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-md-red-subtle border border-status-danger-border text-md-red text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Chat Box */}
      <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-6 min-h-[480px] flex flex-col justify-between">
        {/* Messages */}
        <div className="space-y-4 overflow-y-auto max-h-[420px] pr-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                m.sender === 'user' ? 'bg-md-black text-white' : 'bg-surface-card-subtle text-content-primary border border-surface-border-strong'
              }`}>
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={`p-4 rounded-2xl max-w-lg text-sm whitespace-pre-line leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-md-black text-white font-medium'
                  : 'bg-surface-card text-content-primary border border-surface-border'
              }`}>
                {t(m.text)}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-content-primary font-medium">
              <Sparkles className="w-4 h-4 animate-spin" /> {t("Querying database & analyzing spatial statistics...")}
            </div>
          )}
        </div>

        {/* Sample Suggestions */}
        <div className="pt-4 border-t border-surface-border space-y-2">
          <span className="text-xs text-content-secondary font-medium block">{t("Suggested Queries:")}</span>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(t(q))}
                className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-card-hover border border-surface-border text-xs text-content-primary transition-colors text-left"
              >
                {t(q)}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative pt-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("Ask assistant about city infrastructure data...")}
            className="w-full pl-4 pr-12 py-3.5 rounded-2xl bg-surface-card border border-surface-border text-content-primary text-sm focus:outline-none focus:border-md-black placeholder:text-content-muted"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-action-primary hover:bg-action-primary-hover text-white transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
