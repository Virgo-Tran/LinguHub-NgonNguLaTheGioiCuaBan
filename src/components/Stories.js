"use client";

import { useState, useEffect } from "react";
import { BookOpen, Sparkles, Play, RefreshCw, ChevronRight, BookMarked, Loader2 } from "lucide-react";
import { fetchAIResponse } from "@/services/ai";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Stories() {
  const { user } = useAuth();
  const [story, setStory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("en-US"); // en-US or zh-CN

  const generateStory = async () => {
    setIsLoading(true);
    setStory(null);
    
    // Get some topics or use random
    const topics = ["travel", "friendship", "technology", "nature", "daily life", "mystery"];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    
    const targetLang = language === "en-US" ? "Tiếng Anh" : "Tiếng Trung";
    const prompt = `Viết một câu chuyện ngắn (khoảng 100-150 từ) bằng ${targetLang} về chủ đề: "${topic}". 
    Câu chuyện nên dành cho người đang học ngôn ngữ (từ vựng trung cấp). 
    Hãy định dạng câu chuyện thành JSON với cấu trúc: 
    { "title": "...", "content": "...", "translation": "...", "vocabulary": [{"word": "...", "meaning": "..."}] }
    Lưu ý: Chỉ trả về JSON, không kèm văn bản khác.`;

    try {
      const response = await fetchAIResponse(prompt, "Bạn là một người viết truyện giáo dục chuyên nghiệp cho LinguHub. Luôn trả lời bằng định dạng JSON thuần túy.");
      // Handle potential extra text from AI
      const jsonStart = response.indexOf('{');
      const jsonEnd = response.lastIndexOf('}') + 1;
      const jsonStr = response.substring(jsonStart, jsonEnd);
      const data = JSON.parse(jsonStr);
      setStory(data);
    } catch (error) {
      console.error("Story Generation Error:", error);
      setStory({
        title: "Lỗi tải truyện",
        content: "Không thể kết nối với hệ thống để viết truyện. Vui lòng thử lại sau.",
        translation: "",
        vocabulary: []
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateStory();
  }, [language]);

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-[var(--color-foreground)] flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-[var(--color-duo-blue)]" /> AI Stories
          </h2>
          <p className="text-gray-500 font-bold mt-1 uppercase tracking-widest text-xs">Hệ thống học thuật LinguHub</p>
        </div>
        <div className="flex bg-white/50 backdrop-blur-md p-1 rounded-2xl border-2 border-white">
          <button 
            onClick={() => setLanguage("en-US")}
            className={`px-4 py-2 rounded-xl text-sm font-black transition-all ${language === "en-US" ? "bg-[var(--color-duo-blue)] text-white shadow-lg" : "text-gray-400"}`}
          >
            English
          </button>
          <button 
            onClick={() => setLanguage("zh-CN")}
            className={`px-4 py-2 rounded-xl text-sm font-black transition-all ${language === "zh-CN" ? "bg-[var(--color-duo-blue)] text-white shadow-lg" : "text-gray-400"}`}
          >
            中文
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="card-duo p-20 flex flex-col items-center justify-center gap-6"
          >
            <Loader2 className="w-16 h-16 text-[var(--color-duo-blue)] animate-spin" />
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-700">Đang khởi tạo nội dung...</h3>
              <p className="text-gray-400 font-medium">Một câu chuyện ${language === "en-US" ? "Tiếng Anh" : "Tiếng Trung"} thú vị sắp xuất hiện.</p>
            </div>
          </motion.div>
        ) : story && (
          <motion.div 
            key="story"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-8"
          >
            {/* Story Card */}
            <div className="card-duo p-8 md:p-12 bg-white/90 backdrop-blur-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                 <Sparkles className="w-8 h-8 text-orange-400 opacity-30 animate-pulse" />
              </div>

              <h3 className="text-3xl font-black text-[var(--color-duo-blue)] mb-6">{story.title}</h3>
              
              <div className="text-xl leading-relaxed text-gray-700 font-medium space-y-4">
                {story.content.split('\n').map((para, i) => (
                  <p key={i} className="hover:text-[var(--color-foreground)] transition-colors cursor-default">
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-10 pt-10 border-t-2 border-gray-100 flex flex-wrap gap-4">
                <button 
                  onClick={() => speak(story.content)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" /> Nghe truyện
                </button>
                <button 
                  onClick={generateStory}
                  className="btn-outline flex items-center gap-2"
                >
                  <RefreshCw className="w-5 h-5" /> Truyện khác
                </button>
              </div>

              {/* Translation (Toggle) */}
              <div className="mt-8">
                <details className="group">
                  <summary className="list-none cursor-pointer inline-flex items-center gap-2 text-[var(--color-duo-blue)] font-black uppercase text-sm tracking-widest hover:opacity-80 transition-all">
                    <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" /> Xem bản dịch
                  </summary>
                  <div className="mt-4 p-6 bg-blue-50/50 rounded-2xl border-2 border-blue-100 text-lg italic text-blue-900 leading-relaxed font-medium">
                    {story.translation}
                  </div>
                </details>
              </div>
            </div>

            {/* Vocabulary Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {story.vocabulary?.map((item, idx) => (
                <div key={idx} className="card-duo p-6 flex items-center gap-4 hover:border-[var(--color-duo-blue)] transition-colors group">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[var(--color-duo-blue)] group-hover:bg-[var(--color-duo-blue)] group-hover:text-white transition-colors">
                    <BookMarked className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-[var(--color-foreground)]">{item.word}</h4>
                    <p className="text-gray-500 font-medium text-sm italic">{item.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
