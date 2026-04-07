"use client";

import { useState, useEffect } from "react";
import { Brain, CheckCircle2, XCircle, Clock, Calendar, Zap, ChevronRight, Award } from "lucide-react";
import { getBookmarks, updateBookmark } from "@/services/db";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

// SuperMemo-2 Spaced Repetition Algorithm
function calculateSRS(quality, repetitions, interval, efactor) {
  let nextRepetitions, nextInterval, nextEfactor;

  if (quality >= 3) {
    if (repetitions === 0) {
      nextInterval = 1;
    } else if (repetitions === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.round(interval * efactor);
    }
    nextRepetitions = repetitions + 1;
  } else {
    nextRepetitions = 0;
    nextInterval = 1;
  }

  nextEfactor = efactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (nextEfactor < 1.3) nextEfactor = 1.3;

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + nextInterval);

  return {
    repetition: nextRepetitions,
    interval: nextInterval,
    efactor: nextEfactor,
    nextReview: nextReviewDate.toISOString()
  };
}

export default function ReviewCenter() {
  const { user, addExp } = useAuth();
  const [dueItems, setDueItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    const loadDueItems = async () => {
      if (!user) return;
      const all = await getBookmarks(user.uid);
      const now = new Date();
      // Filter items that are due or never reviewed
      const due = all.filter(item => {
        if (!item.nextReview) return true;
        return new Date(item.nextReview) <= now;
      });
      // Shuffle
      setDueItems(due.sort(() => Math.random() - 0.5));
    };
    loadDueItems();
  }, [user]);

  const handleRate = async (quality) => {
    const current = dueItems[currentIndex];
    const srsData = calculateSRS(
      quality, 
      current.repetition || 0, 
      current.interval || 0, 
      current.efactor || 2.5
    );

    await updateBookmark(user.uid, current.id, srsData);
    
    if (quality >= 3) {
      setStats(s => ({ ...s, correct: s.correct + 1 }));
      addExp(15);
    }
    setStats(s => ({ ...s, total: s.total + 1 }));

    if (currentIndex + 1 < dueItems.length) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    } else {
      setIsFinished(true);
    }
  };

  if (dueItems.length === 0 && !isFinished) {
    return (
      <div className="card-duo p-12 text-center bg-white/80 backdrop-blur-xl">
        <div className="bg-green-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-12 h-12 text-[var(--color-duo-green)]" />
        </div>
        <h3 className="text-2xl font-black mb-2">Tuyệt vời!</h3>
        <p className="text-gray-500 font-medium">Bạn đã hoàn thành tất cả các mục cần ôn tập cho hôm nay.</p>
        <div className="mt-8 flex justify-center gap-4">
            <div className="p-4 bg-blue-50 rounded-2xl border-2 border-blue-100 flex flex-col items-center min-w-[120px]">
                <Clock className="w-6 h-6 text-blue-500 mb-1" />
                <span className="text-xs font-black uppercase tracking-widest text-blue-400">Tiếp theo</span>
                <span className="text-lg font-black text-blue-700">Ngày mai</span>
            </div>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="card-duo p-12 text-center bg-gradient-to-br from-white to-blue-50"
      >
        <Award className="w-20 h-20 text-orange-400 mx-auto mb-6 animate-bounce" />
        <h3 className="text-3xl font-black mb-4">Phiên ôn tập hoàn tất!</h3>
        <p className="text-gray-600 font-medium mb-8 text-lg">Bạn đã ôn tập {stats.total} từ vựng và ghi điểm tốt cho {stats.correct} mục.</p>
        <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-orange-100 inline-block px-12">
            <div className="text-orange-500 font-black text-4xl">+{stats.correct * 15}</div>
            <div className="text-orange-300 font-black uppercase tracking-widest text-sm">Tổng EXP nhận được</div>
        </div>
      </motion.div>
    );
  }

  const current = dueItems[currentIndex];

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-[var(--color-duo-blue)]" />
          <h2 className="text-xl font-black text-gray-700">Ôn tập thông minh (SRS)</h2>
        </div>
        <div className="text-sm font-black text-gray-400 uppercase tracking-widest">
            {currentIndex + 1} / {dueItems.length}
        </div>
      </div>

      <div className="card-duo min-h-[400px] p-8 flex flex-col items-center justify-center relative overflow-hidden bg-white/95 shadow-xl">
        <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
            <div 
                className="h-full bg-[var(--color-duo-blue)] transition-all duration-500" 
                style={{ width: `${((currentIndex + 1) / dueItems.length) * 100}%` }}
            ></div>
        </div>

        <AnimatePresence mode="wait">
          {!showAnswer ? (
            <motion.div 
              key="front"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center gap-8 w-full"
            >
              <div className="text-5xl font-black text-[var(--color-foreground)] text-center break-all">
                {current.word || current.source}
              </div>
              <p className="text-gray-400 font-bold uppercase tracking-widest text-sm italic">Bạn có nhớ nghĩa của từ này không?</p>
              <button 
                onClick={() => setShowAnswer(true)}
                className="btn-primary px-12 text-lg shadow-lg"
              >
                Lật mặt sau
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="back"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-8 w-full"
            >
              <div className="text-center">
                <div className="text-5xl font-black text-[var(--color-duo-blue)] mb-4">{current.word || current.source}</div>
                <div className="text-3xl font-bold text-gray-600 px-6 py-3 bg-gray-50 rounded-2xl border-2 border-gray-100 italic">
                  {current.meaning || current.translation}
                </div>
              </div>

              <div className="w-full mt-8">
                <p className="text-center text-gray-400 font-black uppercase tracking-widest text-xs mb-6 px-4">Đánh giá mức độ ghi nhớ của bạn:</p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <button onClick={() => handleRate(1)} className="p-4 rounded-2xl border-2 border-red-100 bg-red-50 text-red-500 hover:scale-105 transition-all flex flex-col items-center gap-1 group">
                    <XCircle className="w-8 h-8 group-hover:rotate-12 transition-transform" />
                    <span className="font-black text-xs uppercase tracking-tighter">Quên hẳn</span>
                  </button>
                  <button onClick={() => handleRate(3)} className="p-4 rounded-2xl border-2 border-orange-100 bg-orange-50 text-orange-500 hover:scale-105 transition-all flex flex-col items-center gap-1 group">
                    <Zap className="w-8 h-8 group-hover:-translate-y-1 transition-transform" />
                    <span className="font-black text-xs uppercase tracking-tighter">Gần nhớ</span>
                  </button>
                  <button onClick={() => handleRate(4)} className="p-4 rounded-2xl border-2 border-blue-100 bg-blue-50 text-blue-500 hover:scale-105 transition-all flex flex-col items-center gap-1 group">
                    <Calendar className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="font-black text-xs uppercase tracking-tighter">Nhớ tốt</span>
                  </button>
                  <button onClick={() => handleRate(5)} className="p-4 rounded-2xl border-2 border-green-100 bg-green-50 text-green-500 hover:scale-105 transition-all flex flex-col items-center gap-1 group">
                    <CheckCircle2 className="w-8 h-8 group-hover:animate-bounce transition-transform" />
                    <span className="font-black text-xs uppercase tracking-tighter">Rất dễ</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
