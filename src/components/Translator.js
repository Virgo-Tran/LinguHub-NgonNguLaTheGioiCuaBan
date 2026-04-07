"use client";

import { useState } from "react";
import { ArrowRightLeft, Volume2, Copy, Loader2, BookmarkPlus } from "lucide-react";
import { addBookmark, addHistory } from "@/services/db";
import { useAuth } from "@/context/AuthContext";

export default function Translator() {
  const { user, addExp } = useAuth();
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("vi");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [note, setNote] = useState("");
  const [tag, setTag] = useState("Giao tiếp");

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsLoading(true);
    
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(sourceText)}&langpair=${sourceLang}|${targetLang}`);
      const data = await res.json();
      
      if (data && data.responseData && data.responseData.translatedText) {
        const translated = data.responseData.translatedText;
        setTranslatedText(translated);
        // Lưu lịch sử
        if (user) {
          addHistory(user.uid, sourceText, translated, sourceLang, targetLang);
          addExp(5);
        }
      } else {
        setTranslatedText("Không thể dịch nội dung này.");
      }
    } catch (error) {
      console.error("Lỗi khi gọi API Dịch:", error);
      setTranslatedText("Lỗi kết nối API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const playAudio = (text, lang) => {
    if (!text || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    // Maps standard lang code to SpeechSynthesis locales
    utterance.lang = lang === "en" ? "en-US" : lang === "zh" ? "zh-CN" : "vi-VN";
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
  };

  const saveToBookmarks = async () => {
    if (!translatedText || !user) return;
    await addBookmark(user.uid, {
      word: sourceText,
      meaning: translatedText,
      lang: sourceLang,
      tag: tag,
      note: note
    });
    alert("Đã lưu vào bộ thẻ Flashcard!");
    setShowSaveModal(false);
    setNote("");
  };

  return (
    <div className="card-duo p-6 mt-6 max-w-4xl w-full mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-4 bg-gray-100 p-2 rounded-xl">
        <select 
          value={sourceLang} 
          onChange={(e) => setSourceLang(e.target.value)}
          className="bg-transparent font-bold text-lg outline-none cursor-pointer"
        >
          <option value="en">Tiếng Anh</option>
          <option value="zh">Tiếng Trung</option>
          <option value="vi">Tiếng Việt</option>
        </select>

        <button 
          onClick={handleSwap} 
          className="p-3 bg-white rounded-full text-gray-500 hover:text-[var(--color-duo-blue)] border-2 border-[var(--color-duo-gray)] transition-all hover:scale-110 active:scale-95"
        >
          <ArrowRightLeft className="w-5 h-5" />
        </button>

        <select 
          value={targetLang} 
          onChange={(e) => setTargetLang(e.target.value)}
          className="bg-transparent font-bold text-lg outline-none cursor-pointer"
        >
          <option value="en">Tiếng Anh</option>
          <option value="zh">Tiếng Trung</option>
          <option value="vi">Tiếng Việt</option>
        </select>
      </div>

      <div className="flex flex-col md:flex-row gap-4 h-64">
        {/* Source Text Area */}
        <div className="flex-1 flex flex-col border-2 border-[var(--color-duo-gray)] rounded-xl relative focus-within:border-[var(--color-duo-blue)] transition-colors">
          <textarea 
            className="flex-1 w-full p-4 bg-transparent outline-none resize-none font-medium text-lg leading-relaxed rounded-xl"
            placeholder="Nhập văn bản vào đây..."
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleTranslate()}
          />
          <div className="absolute bottom-2 right-2 flex gap-2">
            <button onClick={() => playAudio(sourceText, sourceLang)} className="p-2 text-gray-400 hover:text-[var(--color-duo-green)] transition-colors" title="Nghe phát âm">
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Button for Mobile / Divider */}
        <div className="hidden md:flex flex-col justify-center">
          <button 
            className="btn-primary flex items-center justify-center p-4 rounded-full"
            onClick={handleTranslate}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRightLeft className="w-6 h-6" />}
          </button>
        </div>

        {/* Translation Output Area */}
        <div className="flex-1 flex flex-col bg-gray-50 border-2 border-[var(--color-duo-gray)] rounded-xl relative">
          <textarea 
            readOnly
            className="flex-1 w-full p-4 bg-transparent outline-none resize-none font-medium text-lg text-[var(--color-foreground)] leading-relaxed"
            placeholder="Bản dịch sẽ xuất hiện tại đây..."
            value={translatedText}
          />
           <div className="absolute bottom-2 right-2 flex gap-2">
            <button onClick={() => playAudio(translatedText, targetLang)} className="p-2 text-gray-400 hover:text-[var(--color-duo-blue)] transition-colors" title="Nghe bản dịch">
              <Volume2 className="w-5 h-5" />
            </button>
            <button onClick={() => copyToClipboard(translatedText)} className="p-2 text-gray-400 hover:text-gray-700 transition-colors" title="Sao chép">
              <Copy className="w-5 h-5" />
            </button>
             <button onClick={() => setShowSaveModal(true)} className="p-2 text-gray-400 hover:text-[var(--color-duo-orange)] transition-colors active:scale-95" title="Lưu từ vựng">
              <BookmarkPlus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Save Bookmark Modal (Inline) */}
      {showSaveModal && (
        <div className="mt-4 p-6 bg-orange-50 rounded-2xl border-2 border-orange-200 animate-in fade-in slide-in-from-top-4">
          <h4 className="font-bold text-orange-800 mb-4 flex items-center gap-2">
            Lưu vào bộ sưu tập của bạn
          </h4>
          <div className="flex flex-col gap-3">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="flex flex-col gap-1">
                 <label className="text-xs font-bold text-orange-400 uppercase tracking-widest pl-1">Phân loại (Tag)</label>
                 <select 
                   value={tag} 
                   onChange={(e) => setTag(e.target.value)}
                   className="bg-white border-2 border-orange-100 rounded-xl px-4 py-2 outline-none focus:border-orange-400 font-bold"
                 >
                   <option value="Giao tiếp">Giao tiếp</option>
                   <option value="Công việc">Công việc</option>
                   <option value="Du lịch">Du lịch</option>
                   <option value="IELTS/TOEIC">IELTS/TOEIC</option>
                   <option value="Công nghệ">Công nghệ</option>
                 </select>
               </div>
                <div className="flex flex-col gap-1">
                 <label className="text-xs font-bold text-orange-400 uppercase tracking-widest pl-1">Ghi chú (Note)</label>
                 <input 
                   type="text" 
                   className="bg-white border-2 border-orange-100 rounded-xl px-4 py-2 outline-none focus:border-orange-400 font-bold"
                   placeholder="Nhắc nhở học tập..."
                   value={note}
                   onChange={(e) => setNote(e.target.value)}
                 />
               </div>
             </div>
             <div className="flex gap-2 mt-2">
               <button onClick={saveToBookmarks} className="btn-primary flex-1 !bg-orange-500 !border-orange-700 !py-2">Lưu lại</button>
               <button onClick={() => setShowSaveModal(false)} className="btn-outline flex-1 !py-2">Hủy</button>
             </div>
          </div>
        </div>
      )}

      <div className="mt-4 md:hidden">
         <button className="btn-primary w-full" onClick={handleTranslate}>
            {isLoading ? "Đang dịch..." : "Dịch"}
         </button>
      </div>
    </div>
  );
}
