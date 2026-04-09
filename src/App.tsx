/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw } from 'lucide-react';

interface Question {
  num1: number;
  num2: number;
  answer: number;
  options: number[];
}

export default function App() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const generateQuestion = useCallback(() => {
    // 两位数 (10-99) 乘以 一位数 (2-9)
    const num1 = Math.floor(Math.random() * 90) + 10;
    const num2 = Math.floor(Math.random() * 8) + 2;
    const answer = num1 * num2;

    // 生成干扰项
    const optionsSet = new Set<number>([answer]);
    while (optionsSet.size < 4) {
      const offset = Math.floor(Math.random() * 20) - 10;
      const wrongAnswer = answer + offset;
      if (wrongAnswer > 0 && wrongAnswer !== answer) {
        optionsSet.add(wrongAnswer);
      }
    }

    const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);
    setQuestion({ num1, num2, answer, options });
    setFeedback(null);
  }, []);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleOptionClick = (selected: number) => {
    if (!question) return;

    if (selected === question.answer) {
      setFeedback('correct');
      setScore(s => s + 1);
      // 延迟出下一题，让用户看到“太棒了”
      setTimeout(() => {
        generateQuestion();
      }, 1000);
    } else {
      setFeedback('wrong');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  if (!question) return null;

  return (
    <div className="min-h-screen bg-[#FFF9F0] flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-[#FFD1DC] rounded-full blur-3xl opacity-30 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-[#B2E2F2] rounded-full blur-3xl opacity-30 animate-pulse" />

      <motion.div
        animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md bg-white/80 backdrop-blur-sm rounded-[40px] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-8 border-[#FDF2F2]"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="bg-[#E0F7FA] px-4 py-2 rounded-full text-[#00838F] font-bold text-lg shadow-sm">
            得分: {score}
          </div>
          <button
            onClick={() => { setScore(0); generateQuestion(); }}
            className="p-2 bg-[#FFF3E0] rounded-full text-[#EF6C00] hover:scale-110 transition-transform"
          >
            <RefreshCw size={24} />
          </button>
        </div>

        {/* Question Area */}
        <div className="text-center mb-12">
          <div className="text-sm text-gray-400 font-medium mb-2 tracking-widest uppercase">乘法练习</div>
          <div className="text-7xl font-black text-[#4A4A4A] flex items-center justify-center gap-4">
            <span>{question.num1}</span>
            <span className="text-[#FFB7B2] text-5xl">×</span>
            <span>{question.num2}</span>
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
            const colors = [
              'bg-[#FFB7B2] hover:bg-[#FF9992]',
              'bg-[#B2E2F2] hover:bg-[#8ED4EB]',
              'bg-[#FDFD96] hover:bg-[#F9F978]',
              'bg-[#C1E1C1] hover:bg-[#A8D1A8]',
            ];
            return (
              <motion.button
                key={`${question.num1}-${question.num2}-${opt}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOptionClick(opt)}
                className={`${colors[idx]} h-20 rounded-3xl text-2xl font-bold text-white shadow-[0_8px_0_rgba(0,0,0,0.1)] flex items-center justify-center transition-colors`}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>

        {/* Feedback Overlay */}
        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 rounded-[40px] z-20 pointer-events-none"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <Sparkles className="text-[#FFD700] w-20 h-20 mb-4" />
              </motion.div>
              <div className="text-4xl font-black text-[#FF6B6B]">太棒了！</div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Footer Hint */}
      <div className="mt-8 text-gray-400 font-medium text-sm">
        加油！你是最棒的小数学家 🌟
      </div>
    </div>
  );
}
