'use client';

import { useState } from 'react';
import { Copy, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertDraftCardProps {
  platform: 'whatsapp' | 'vms' | 'radio';
  content: string;
}

const PLATFORM_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  vms: "VMS",
  radio: "Radio"
};

export function AlertDraftCard({ platform, content: initialContent }: AlertDraftCardProps) {
  const [content, setContent] = useState(initialContent);
  const [copied, setCopied] = useState(false);
  const [publishedTime, setPublishedTime] = useState<string | null>(null);

  const isVms = platform === 'vms';
  const isTooLong = isVms && content.length > 80;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePublish = () => {
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setPublishedTime(time);
  };

  return (
    <div className="bg-white/50 border border-white/60 rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-[11px] font-bold text-[#18181b] uppercase tracking-wider">
          {PLATFORM_LABELS[platform]} Draft
        </h4>
        
        {isVms && (
          <div className={cn(
            "text-[10px] font-bold px-1.5 py-0.5 rounded-md",
            isTooLong ? "text-red-600 bg-red-100/50" : "text-green-600 bg-green-100/50"
          )}>
            {content.length} / 80 chars
          </div>
        )}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={publishedTime !== null}
        className={cn(
          "w-full bg-white/50 p-3 rounded-xl text-[11px] text-[#18181b] leading-relaxed resize-none border focus:ring-1 outline-none transition-all",
          isTooLong ? "border-red-200 focus:ring-red-500" : "border-gray-100 focus:ring-[#1a6bff]"
        )}
        rows={3}
      />

      {isTooLong && (
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-red-600 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="w-3 h-3" /> Shorten before publishing
        </div>
      )}

      <div className="flex gap-2">
        <button 
          onClick={handleCopy}
          className={cn(
            "flex-1 h-9 flex items-center justify-center gap-2 rounded-xl text-[10px] font-bold border transition-all duration-300",
            copied ? "bg-green-50 text-green-600 border-green-400" : "bg-white text-gray-500 border-gray-100 hover:border-gray-200"
          )}
        >
          {copied ? <><CheckCircle2 className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
        </button>

        {publishedTime ? (
          <div className="flex-[1.5] h-9 flex items-center justify-center gap-2 bg-green-100 text-[#00c97d] text-[10px] font-bold rounded-xl border border-green-200 animate-in zoom-in-95">
            <CheckCircle2 className="w-3.5 h-3.5" /> Published {publishedTime}
          </div>
        ) : (
          <button 
            onClick={handlePublish}
            disabled={isTooLong}
            className="flex-[1.5] h-9 flex items-center justify-center gap-2 bg-[#1a6bff] disabled:bg-gray-200 text-white text-[10px] font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Send className="w-3.5 h-3.5" /> Publish to {isVms ? "VMS" : PLATFORM_LABELS[platform]}
          </button>
        )}
      </div>
    </div>
  );
}
