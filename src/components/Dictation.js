"use client";

import { useState, useEffect } from "react";
import { Headphones, Play, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { getBookmarks } from "@/services/db";
import { useAuth } from "@/context/AuthContext";

export default function Dictation() {
  const { user, addExp } = useAuth();
  const [currentSentence, setCurrentSentence] = useState(null);
  const [userInput, setUserInput] = useState("");
  const [isCorrect, setIsCorrect] = useState(null);
  const [history, setHistory] = useState([]);
  const [currentLang, setCurrentLang] = useState("en-US");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNewSentence();
  }, [user]);

  const loadNewSentence = async () => {
    setIsLoading(true);
    setIsCorrect(null);
    setUserInput("");
    
    const bookmarks = await getBookmarks(user?.uid) || [];
    const sourceData = bookmarks.length > 0 ? bookmarks : [
      { word: "How are you doing today?", meaning: "Hôm nay bạn thế nào?" },
      { word: "English is fun to learn.", meaning: "Học tiếng Anh rất thú vị." },
      { word: "Practice makes perfect.", meaning: "Có công mài sắt có ngày nên kim." }
    ];

    const random = sourceData[Math.floor(Math.random() * sourceData.length)];
    setCurrentSentence({
        text: random.word || random.source,
        meaning: random.meaning || random.translated
    });
    // Detect language
    const lang = random.lang === "zh" ? "zh-CN" : "en-US";
    setCurrentLang(lang);
    setIsLoading(false);
  };

  const playAudio = () => {
    if (!currentSentence || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(currentSentence.text);
    utterance.lang = currentLang;
    utterance.rate = 0.8; // Slower for dictation
    window.speechSynthesis.speak(utterance);
  };

  const playSound = (type) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      if (type === "correct") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.1);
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
    } catch (e) {}
  };

  const checkAnswer = () => {
    if (!userInput.trim()) return;
    const cleanInput = userInput.trim().toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
    const cleanTarget = currentSentence.text.trim().toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
    
    if (cleanInput === cleanTarget) {
      playSound("correct");
      setIsCorrect(true);
      addExp(15);
    } else {
      playSound("incorrect");
      setIsCorrect(false);
    }
  };

  if (isLoading) return <div className="card-duo p-8 text-center animate-pulse">Đang nạp bài tập...</div>;

  return (
    <div className="card-duo p-6 mt-6 border-t-8 border-t-[var(--color-duo-orange)]">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-[var(--color-foreground)]">
        <Headphones className="w-6 h-6 text-[var(--color-duo-orange)]" />
        Luyện Nghe Chép (Dictation)
      </h3>

      <div className="flex flex-col items-center gap-6 py-4">
        <button 
          onClick={playAudio}
          className="w-24 h-24 bg-[var(--color-duo-orange)] text-white rounded-full flex items-center justify-center border-b-8 border-[var(--color-duo-orange-dark)] active:border-b-0 active:translate-y-2 transition-all shadow-lg group"
        >
          <Play className="w-10 h-10 group-hover:scale-110 transition-transform" />
        </button>

        <div className="w-full max-w-md">
          <input 
            type="text"
            className={`w-full p-4 bg-gray-50 border-2 rounded-2xl outline-none text-center font-bold text-lg transition-all ${
                isCorrect === true ? "border-[var(--color-duo-green)] bg-green-50" : 
                isCorrect === false ? "border-[var(--color-duo-red)] bg-red-50 shake" : 
                "border-[var(--color-duo-gray)] focus:border-[var(--color-duo-orange)]"
            }`}
            placeholder="Bạn nghe được gì?"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
            readOnly={isCorrect === true}
          />
        </div>

        {isCorrect !== null && (
          <div className={`flex flex-col items-center gap-2 animate-in zoom-in duration-300`}>
            {isCorrect ? (
              <>
                <div className="flex items-center gap-2 text-[var(--color-duo-green)] font-black text-xl">
                  <CheckCircle2 className="w-6 h-6" /> Chính xác!
                </div>
                <p className="text-gray-500 font-medium italic">"{currentSentence.meaning}"</p>
                <button onClick={loadNewSentence} className="btn-primary mt-2 !bg-[var(--color-duo-green)] !border-[var(--color-duo-green-dark)]">Câu tiếp theo</button>
              </>
            ) : (
              <>
                 <div className="flex items-center gap-2 text-[var(--color-duo-red)] font-black text-xl">
                  <XCircle className="w-6 h-6" /> Chưa đúng rồi
                </div>
                <button onClick={() => setIsCorrect(null)} className="text-sm font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 mt-2">Thử lại</button>
                <button onClick={() => { setIsCorrect(true); setUserInput(currentSentence.text); }} className="text-sm font-bold text-[var(--color-duo-blue)] uppercase tracking-widest mt-1">Xem đáp án</button>
              </>
            )}
          </div>
        )}

        {isCorrect === null && (
           <button 
           onClick={checkAnswer}
           className="btn-primary w-full max-w-xs !bg-[var(--color-duo-orange)] !border-[var(--color-duo-orange-dark)]"
         >
           Kiểm tra
         </button>
        )}
      </div>
    </div>
  );
}
