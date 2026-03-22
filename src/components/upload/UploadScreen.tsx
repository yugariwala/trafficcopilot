'use client';

import { useApp } from '@/context/AppContext';
import { UploadDropzone } from './UploadDropzone';
import { motion } from 'framer-motion';

export function UploadScreen() {
  const { state } = useApp();

  return (
    <div className="min-h-screen bg-[#f0f4ff] relative overflow-hidden flex items-center justify-center px-4">
      {/* Decorative Background Circles */}
      <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-400/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[5%] right-[-5%] w-[350px] h-[350px] bg-purple-400/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-[20%] right-[15%] w-[300px] h-[300px] bg-teal-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      <main className="relative z-10 w-full max-w-xl mx-auto">
        <UploadDropzone />
      </main>
    </div>
  );
}
