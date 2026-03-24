
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Props {
  department: string;
  context: string;
  placeholder?: string;
}

export default function DepartmentAssistant({ department, context, placeholder }: Props) {
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string}[]>([
    { 
      role: 'assistant', 
      content: `Hello! I am your ${department} AI Assistant. How can I help you prepare your material or research topics today?` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [...messages, userMsg].map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction: `You are a specialized AI assistant for the ${department} department at NXT Training. 
          Context: ${context}. 
          Your goal is to help the user prepare scientific material, lectures, or solve department-specific problems. 
          Be highly technical and helpful in this specific field.`
        }
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response.text || "Error" }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Connection error." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[2rem] border-2 border-slate-200 overflow-hidden shadow-2xl ring-4 ring-blue-50">
      <div className="bg-slate-900 p-4 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-8 bg-white rounded-lg flex items-center justify-center p-1.5">
            <Logo />
          </div>
          <span className="text-sm font-black text-white uppercase tracking-widest">{department} AI Server</span>
        </div>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
              <div className="prose prose-sm max-w-none prose-slate">
                <ReactMarkdown>
                  {m.content}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && <Loader2 className="w-4 h-4 animate-spin mx-auto text-blue-600" />}
      </div>
      <div className="p-4 bg-white border-t-2 border-slate-100 shrink-0">
        <div className="flex gap-2 bg-slate-100 p-2 rounded-2xl border-2 border-slate-200 focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-50 transition-all">
          <input
            className="flex-1 bg-transparent border-none px-4 py-2 text-sm font-bold text-slate-800 outline-none placeholder:text-slate-400"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder={placeholder || "Type your question here..."}
            autoFocus
          />
          <button 
            onClick={handleSend} 
            disabled={isLoading}
            className="bg-red-600 text-white p-3 rounded-xl hover:bg-red-700 transition-all shadow-lg disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center mt-2">NXT-System AI • Powered by Gemini</p>
      </div>
    </div>
  );
}
