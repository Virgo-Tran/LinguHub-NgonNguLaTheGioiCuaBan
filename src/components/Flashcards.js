"use client";

import { useState, useEffect } from "react";
import { Layers, ChevronRight, ChevronLeft, Volume2, Trophy, Filter } from "lucide-react";
import { getBookmarks } from "@/services/db";
import { useAuth } from "@/context/AuthContext";

const TAGS = ["Tất cả", "Giao tiếp", "Công việc", "Du lịch", "IELTS/TOEIC", "Công nghệ"];

export default function Flashcards() {
  const { user, addExp } = useAuth();
  const [allCards, setAllCards] = useState([]);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState("Tất cả");

  useEffect(() => {
    async function loadCards() {
      setIsLoading(true);
      const bookmarks = await getBookmarks(user?.uid) || [];

      const defaultCards = [
        { front: "Hello", back: "Xin chào", type: "Từ tĩnh", tag: "Giao tiếp" },
        { front: "Thank you", back: "Cảm ơn", type: "Từ tĩnh", tag: "Giao tiếp" },
        { front: "Awesome", back: "Tuyệt vời", type: "Từ tĩnh", tag: "Giao tiếp" },
      ];

      const loaded = bookmarks.length === 0
        ? defaultCards
        : bookmarks.map(b => ({
            front: b.word || b.source,
            back: b.meaning || b.translated,
            tag: b.tag || "Giao tiếp",
            note: b.note || "",
            type: "Từ đã lưu"
          }));

      setAllCards(loaded);
      setCards(loaded);
      setIsLoading(false);
    }
    loadCards();
  }, [user]);

  // Filter cards when tag changes
  useEffect(() => {
    if (selectedTag === "Tất cả") {
      setCards(allCards);
    } else {
      setCards(allCards.filter(c => c.tag === selectedTag));
    }
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedTag, allCards]);

  const nextCard = () => {
    setIsFlipped(false);
    addExp(5);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev === 0 ? cards.length - 1 : prev - 1));
    }, 150);
  };

  const playAudio = (e) => {
    e.stopPropagation();
    if (!cards[currentIndex]?.front || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(cards[currentIndex].front);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  if (isLoading) {
    return <div className="card-duo p-8 mt-6 text-center text-gray-500 font-bold animate-pulse">Đang tải thẻ ghi nhớ...</div>;
  }

  const currentCard = cards[currentIndex];

  if (!currentCard) {
    return (
      <div className="card-duo p-8 mt-6 text-center text-gray-500">
        <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="font-bold">Không có thẻ nào trong mục &quot;{selectedTag}&quot;</p>
        <button onClick={() => setSelectedTag("Tất cả")} className="btn-outline mt-4 text-sm">Xem tất cả</button>
      </div>
    );
  }

  return (
    <div className="card-duo p-6 mt-6 max-w-4xl w-full mx-auto relative overflow-hidden bg-[var(--color-duo-gray)] bg-opacity-20 border-0">

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2 text-[var(--color-duo-blue-dark)]">
          <Layers className="w-6 h-6 text-[var(--color-duo-blue)]" />
          Luyện Thẻ Ghi Nhớ (Flashcards)
        </h3>

        {/* Tag Filter Dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={selectedTag}
            onChange={e => setSelectedTag(e.target.value)}
            className="bg-white border-2 border-[var(--color-duo-gray)] rounded-xl px-3 py-1 font-bold text-sm outline-none focus:border-[var(--color-duo-blue)] transition-colors cursor-pointer"
          >
            {TAGS.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
          <span className="font-bold text-gray-500 bg-white px-4 py-1 rounded-full border-2 border-gray-200">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>
      </div>

      <div className="relative w-full aspect-[2/1] max-h-80 perspective-1000 my-4" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`w-full h-full relative preserve-3d transition-transform duration-500 ease-in-out cursor-pointer ${isFlipped ? 'rotate-x-180' : ''}`}>

          {/* Front Face */}
          <div className="absolute w-full h-full bg-white rounded-2xl border-4 border-[var(--color-duo-gray)] shadow-sm flex flex-col items-center justify-center backface-hidden p-6 z-20">
            <h2 className="text-4xl md:text-5xl font-black text-center text-[var(--color-foreground)] mb-4">{currentCard?.front}</h2>
            <button onClick={playAudio} className="p-3 bg-gray-100 rounded-full hover:bg-[var(--color-duo-blue-light)] hover:text-white transition-colors absolute bottom-6">
              <Volume2 className="w-6 h-6" />
            </button>
            <span className="absolute top-4 right-4 text-xs font-bold text-gray-300 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded-lg">{currentCard?.tag}</span>
          </div>

          {/* Back Face */}
          <div className="absolute w-full h-full bg-[var(--color-duo-green)] text-white rounded-2xl border-4 border-[var(--color-duo-green-dark)] shadow-sm flex flex-col items-center justify-center backface-hidden rotate-x-180 p-6 z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-center drop-shadow-md">{currentCard?.back}</h2>
            {currentCard?.note && (
              <p className="mt-3 text-sm text-white/80 italic bg-black/10 px-3 py-1 rounded-xl">📝 {currentCard.note}</p>
            )}
            <div className="absolute top-4 left-4 shrink-0">
              <Trophy className="w-8 h-8 text-[#ffaf33] opacity-80" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6 gap-4">
        <button onClick={prevCard} className="btn-outline flex-1 py-4 flex justify-center items-center gap-2 text-lg">
          <ChevronLeft className="w-6 h-6" /> Trở lại
        </button>
        <button onClick={nextCard} className="btn-primary flex-1 py-4 flex justify-center items-center gap-2 text-lg">
          Tiếp theo <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-x-180 { transform: rotateX(180deg); }
      `}} />
    </div>
  );
}
