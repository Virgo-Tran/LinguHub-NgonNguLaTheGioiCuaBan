"use client";

import { useState, useEffect } from "react";
import { Mic, MicOff, Volume2, Trophy, RotateCcw, Activity } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getBookmarks } from "@/services/db";

export default function SpeechPractice() {
  const { user, addExp } = useAuth();
  const [targetWord, setTargetWord] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [currentLang, setCurrentLang] = useState("en-US");
  const [transcript, setTranscript] = useState("");
  const [score, setScore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNewWord();
  }, [user]);

  const loadNewWord = async () => {
    setIsLoading(true);
    setScore(null);
    setTranscript("");
    
    const bookmarks = await getBookmarks(user?.uid) || [];
    const sourceData = bookmarks.length > 0 ? bookmarks : [
      { word: "Beautiful", meaning: "Đẹp" },
      { word: "Opportunity", meaning: "Cơ hội" },
      { word: "Synchronize", meaning: "Đồng bộ hóa" },
      { word: "Aesthetic", meaning: "Thẩm mỹ" }
    ];

    const random = sourceData[Math.floor(Math.random() * sourceData.length)];
    setTargetWord(random.word || random.source);
    // Detect language
    const lang = random.lang === "zh" ? "zh-CN" : "en-US";
    setCurrentLang(lang);
    setIsLoading(false);
  };

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = currentLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    
    recognition.onresult = (event) => {
      const result = event.results[0][0].transcript;
      setTranscript(result);
      
      // Basic scoring logic
      const target = targetWord.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
      const input = result.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
      
      if (input === target) {
        setScore(100);
        addExp(20);
      } else if (target.includes(input) || input.includes(target)) {
        setScore(70);
        addExp(10);
      } else {
        setScore(30);
        addExp(2);
      }
    };

    recognition.start();
  };

  const playAudio = () => {
     if (!targetWord || !window.speechSynthesis) return;
     const utterance = new SpeechSynthesisUtterance(targetWord);
     utterance.lang = currentLang;
     window.speechSynthesis.speak(utterance);
  };

  if (isLoading) return <div className="card-duo p-8 text-center animate-pulse">Chuẩn bị bài học nói...</div>;

  return (
    <div className="card-duo p-6 mt-6 border-t-8 border-t-[var(--color-duo-blue-light)]">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-[var(--color-foreground)]">
        <Activity className="w-6 h-6 text-[var(--color-duo-blue)]" />
        Luyện Phát Âm (Speech Practice)
      </h3>

      <div className="flex flex-col items-center gap-6 py-6">
        <div className="flex flex-col items-center gap-2">
            <h2 className="text-4xl md:text-5xl font-black text-[var(--color-duo-blue-dark)] text-center tracking-tight">
                {targetWord}
            </h2>
            <button onClick={playAudio} className="p-3 bg-[var(--color-duo-blue)] text-white rounded-full hover:scale-110 active:scale-95 transition-transform shadow-md">
                <Volume2 className="w-6 h-6" />
            </button>
        </div>

        <div className="relative">
            <button 
                onClick={isRecording ? null : startRecording}
                className={`w-28 h-28 rounded-full flex items-center justify-center border-b-8 transition-all shadow-xl ${
                    isRecording 
                        ? "bg-red-500 border-red-700 animate-pulse cursor-not-allowed" 
                        : "bg-[var(--color-duo-green)] border-[var(--color-duo-green-dark)] active:border-b-0 active:translate-y-2"
                }`}
                disabled={isRecording}
            >
                {isRecording ? <MicOff className="w-12 h-12 text-white" /> : <Mic className="w-12 h-12 text-white" />}
            </button>
            {isRecording && (
                <div className="absolute top-[-10px] right-[-10px] bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-full uppercase italic animate-bounce">Live</div>
            )}
        </div>

        {transcript && (
            <div className="text-center animate-in slide-in-from-bottom-2 duration-300">
               <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Bạn vừa đọc:</span>
               <p className="text-2xl font-black text-[var(--color-foreground)] mt-1 italic">"{transcript}"</p>
            </div>
        )}

        {score !== null && (
            <div className={`flex flex-col items-center gap-2 animate-in zoom-in`}>
                <div className="bg-white border-4 border-gray-100 rounded-[2rem] p-6 flex flex-col items-center gap-2 shadow-sm min-w-48">
                    <Trophy className={`w-12 h-12 ${score > 70 ? "text-[#ffaf33]" : "text-gray-300"}`} />
                    <span className="text-4xl font-black">{score}%</span>
                    <span className={`font-bold p-1 px-3 rounded-lg text-sm ${score === 100 ? "bg-green-100 text-green-700" : score > 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                        {score === 100 ? "Tuyệt vời!" : score > 50 ? "Tạm được" : "Chưa chuẩn"}
                    </span>
                </div>
                <button onClick={loadNewWord} className="btn-primary mt-4 w-full">Từ tiếp theo</button>
            </div>
        )}

      </div>
    </div>
  );
}
