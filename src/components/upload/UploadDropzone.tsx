'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { GlassCard } from '@/components/shared/GlassCard';
import { Upload, FileVideo, CheckCircle2, Shield, Loader2, X, MapPin, AlertCircle, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LOADING_STEPS = [
  "Uploading footage...",
  "Detecting location...",
  "Analyzing severity...",
  "Counting casualties...",
  "Analysis complete ✓"
];

export function UploadDropzone() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const { state, dispatch } = useApp();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (state.isAnalyzing && currentStep < LOADING_STEPS.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => prev + 1);
      }, 700);
    }
    return () => clearInterval(interval);
  }, [state.isAnalyzing, currentStep]);

  const handleFile = (selectedFile: File) => {
    if (selectedFile.type.startsWith('video/')) {
      setFile(selectedFile);
      setVideoUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleUpload = useCallback(() => {
    if (!file && !state.isAnalyzing) return;
    
    dispatch({ type: 'START_ANALYSIS' });
    setCurrentStep(0);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 10 + 2;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        dispatch({ type: 'UPDATE_PROGRESS', payload: 100 });
        setTimeout(() => {
          dispatch({ type: 'COMPLETE_ANALYSIS' });
          router.push('/');
        }, 1300); // Give time for the final step text
      }
      dispatch({ type: 'UPDATE_PROGRESS', payload: Math.min(progress, 100) });
    }, 300);
  }, [file, state.isAnalyzing, dispatch, router]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
  };

  return (
    <GlassCard className="p-8 shadow-lg rounded-[32px] w-full" animate={true} delay={0.2}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Shield className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h1 className="text-xl font-semibold text-foreground flex items-center justify-center gap-2">
          TrafficCoPilot
          <span className="bg-purple-100 text-purple-700 text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
            AI Co-Pilot
          </span>
        </h1>
        <p className="text-[13px] text-gray-500 font-medium">AI Incident Command</p>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !state.isAnalyzing && !file && fileInputRef.current?.click()}
        className={`
          relative rounded-2xl border-2 border-dashed transition-all duration-300 min-h-[240px] flex flex-col items-center justify-center
          ${isDragging ? 'bg-primary/5 border-primary' : 'bg-primary/5 border-blue-300'}
          ${state.isAnalyzing ? 'cursor-default' : 'cursor-pointer hover:bg-white/50'}
          overflow-hidden
        `}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          accept="video/*"
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {state.isAnalyzing ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full px-10 flex flex-col items-center"
            >
              <div className="w-full h-1 bg-gray-100 rounded-full mb-6 overflow-hidden">
                <motion.div
                  className="h-full bg-primary animate-pulse"
                  initial={{ width: 0 }}
                  animate={{ width: `${state.analysisProgress}%` }}
                />
              </div>
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <div className="text-sm font-medium text-foreground mb-4 h-5">
                {LOADING_STEPS[currentStep]}
              </div>
              <div className="space-y-1 w-full max-w-[180px]">
                {LOADING_STEPS.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px]">
                    <div className={`w-3 h-3 rounded-full flex items-center justify-center ${idx <= currentStep ? 'bg-success/20 text-success' : 'bg-gray-100 text-gray-300'}`}>
                      {idx < currentStep || (idx === currentStep && currentStep === LOADING_STEPS.length - 1) ? (
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      ) : (
                        <div className="w-1 h-1 bg-current rounded-full" />
                      )}
                    </div>
                    <span className={idx <= currentStep ? 'text-gray-600 font-medium' : 'text-gray-300'}>
                      {step.replace('...', '')}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : file ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full p-4 h-full flex flex-col items-center"
            >
              <div className="w-full relative bg-black rounded-xl aspect-video overflow-hidden">
                <video src={videoUrl!} className="w-full h-full object-contain" autoPlay muted loop />
                <button
                  onClick={removeFile}
                  className="absolute top-2 right-2 flex items-center gap-1 text-[11px] font-bold text-danger bg-white/90 px-2 py-1 rounded-lg hover:bg-white transition-colors"
                >
                  <X className="w-3 h-3" />
                  Remove
                </button>
              </div>
              <div className="mt-3 flex gap-2">
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded-full truncate max-w-[120px]">
                  {file.name}
                </span>
                <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded-full">
                  {(file.size / (1024 * 1024)).toFixed(1)} MB
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center px-10"
            >
              <div className="w-16 h-16 bg-white/50 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                <Upload className="w-12 h-12 text-primary" />
              </div>
              <h3 className="text-base font-medium text-foreground mb-1">
                Drop CCTV footage or video here
              </h3>
              <p className="text-[12px] text-gray-400">
                Supports .mp4 .mov .avi — or click to browse
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Button */}
      <button
        onClick={handleUpload}
        disabled={!file || state.isAnalyzing}
        className={`
          w-full h-12 mt-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all
          ${!file || state.isAnalyzing 
            ? 'bg-primary/50 text-white cursor-not-allowed opacity-50' 
            : 'bg-primary text-white hover:bg-blue-700 hover:ring-2 hover:ring-blue-300 hover:ring-offset-2'
          }
        `}
      >
        {state.isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
        {state.isAnalyzing ? 'Analyzing...' : 'Analyze Footage'}
      </button>

      {/* Manual Section */}
      <div className="mt-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-[1px] flex-1 bg-gray-200" />
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">— or enter manually —</span>
          <div className="h-[1px] flex-1 bg-gray-200" />
        </div>

        <div className="space-y-3">
          <div className="relative">
            <select className="w-full h-11 pl-3 pr-10 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer">
              <option>Ahmedabad</option>
              <option>Surat</option>
              <option>Gandhinagar</option>
              <option>Other</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="e.g. SG Highway, Sarkhej Rd"
              className="w-full h-11 pl-10 pr-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="relative">
            <select className="w-full h-11 pl-3 pr-10 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer">
              <option>Minor</option>
              <option>Moderate</option>
              <option>Major</option>
              <option>Critical</option>
            </select>
            <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <button
            onClick={() => router.push('/')}
            className="w-full h-10 border border-primary text-primary hover:bg-primary/5 rounded-xl text-sm font-semibold transition-all mt-2"
          >
            Proceed to Dashboard
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
