"use client";

import { useState, useEffect } from "react";
import { BrainCircuit, Check, X, Trophy } from "lucide-react";
import { getBookmarks } from "@/services/db";
import { useAuth } from "@/context/AuthContext";

export default function Quizzes() {
  const { user, addExp } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    async function loadQuiz() {
      const bookmarks = await getBookmarks(user?.uid) || [];
      // Generate quiz from bookmarks or fallback
      const sourceData = bookmarks.length > 3 ? bookmarks : [
        { word: "Serendipity", meaning: "Sự tình cờ may mắn" },
        { word: "Ephemeral", meaning: "Phù du, chóng vánh" },
        { word: "Luminous", meaning: "Tỏa sáng, rực rỡ" },
        { word: "Petrichor", meaning: "Mùi hương của đất sau mưa" },
      ];

      // Create simple multiple choice
      const generatedQuestions = sourceData.map((item, index) => {
        const correct = item.meaning || item.translated || "Nghĩa của từ";
        // Get random wrong answers
        const wrongAnswers = sourceData
          .filter((_, i) => i !== index)
          .map(i => i.meaning || i.translated || "Nghĩa khác")
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);
        
        const options = [correct, ...wrongAnswers].sort(() => 0.5 - Math.random());
        
        return {
          question: `Nghĩa của từ "${item.word || item.source}" là gì?`,
          options,
          correct
        };
      });

      setQuestions(generatedQuestions.slice(0, 5)); // 5 questions max per quiz
    }
    loadQuiz();
  }, [user]);

  const playSound = (type) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === "correct") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.1); // C6
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      } else {
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      }
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.warn("Audio not supported", e);
    }
  };

  const handleAnswer = (option) => {
    if (showAnswer) return;
    setSelectedOption(option);
    setShowAnswer(true);
    
    if (option === questions[currentIndex].correct) {
      playSound("correct");
      setScore(prev => prev + 1);
    } else {
      playSound("incorrect");
    }

    setTimeout(() => {
      setShowAnswer(false);
      setSelectedOption(null);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setIsFinished(true);
        addExp(score * 10);
      }
    }, 1500);
  };

  const restart = () => {
    setCurrentIndex(0);
    setScore(0);
    setIsFinished(false);
  };

  if (questions.length === 0) return null;

  if (isFinished) {
    return (
      <div className="card-duo p-8 mt-6 max-w-4xl w-full mx-auto text-center flex flex-col items-center animate-in zoom-in duration-300">
        <Trophy className="w-20 h-20 text-[#ffaf33] mb-4" />
        <h2 className="text-3xl font-extrabold text-[var(--color-foreground)] mb-2">Hoàn thành bài kiểm tra!</h2>
        <p className="text-xl font-bold text-gray-500 mb-6">Bạn đạt <span className="text-[var(--color-duo-green)] text-3xl mx-2">{score}/{questions.length}</span> điểm.</p>
        <button onClick={restart} className="btn-primary px-8 py-3 text-lg">Làm lại</button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="card-duo p-6 mt-6 max-w-4xl w-full mx-auto relative border-t-8 border-t-[var(--color-duo-blue)]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2 text-[var(--color-foreground)]">
          <BrainCircuit className="w-6 h-6 text-[var(--color-duo-blue)]" />
          Bài tập Trắc nghiệm
        </h3>
        <span className="font-bold text-gray-500">
          Câu {currentIndex + 1}/{questions.length}
        </span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
        <div 
          className="bg-[var(--color-duo-blue)] h-3 rounded-full transition-all duration-300" 
          style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
        ></div>
      </div>

      <h2 className="text-3xl font-extrabold text-center text-[var(--color-foreground)] mb-8">
        {currentQ.question}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentQ.options.map((option, idx) => {
          let btnClass = "btn-outline py-4 text-lg justify-start text-left normal-case overflow-hidden";
          let Icon = null;

          if (showAnswer) {
            if (option === currentQ.correct) {
              btnClass = "btn-base outline-none bg-[var(--color-duo-green)] text-white border-b-4 border-[var(--color-duo-green-dark)] py-4 text-lg justify-start text-left normal-case";
              Icon = Check;
            } else if (option === selectedOption) {
              btnClass = "btn-base outline-none bg-[var(--color-duo-red)] text-white border-b-4 border-[var(--color-duo-red-dark)] py-4 text-lg justify-start text-left normal-case opacity-80 shake";
              Icon = X;
            } else {
              btnClass += " opacity-50";
            }
          }

          return (
            <button 
              key={idx} 
              onClick={() => handleAnswer(option)}
              className={btnClass}
            >
              <div className="flex items-center justify-between w-full">
                <span>{option}</span>
                {Icon && <Icon className="w-6 h-6 shrink-0 ml-2" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
