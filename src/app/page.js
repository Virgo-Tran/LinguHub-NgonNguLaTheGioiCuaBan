"use client";

import { useAuth } from "@/context/AuthContext";
import { Globe2, LogOut, Flame, BookOpen, Layers, BrainCircuit, User, Home as HomeIcon, ArrowUpFromLine } from "lucide-react";
import AuthPage from "@/components/AuthPage";
import Translator from "@/components/Translator";
import Dictionary from "@/components/Dictionary";
import WordOfDay from "@/components/WordOfDay";
import Flashcards from "@/components/Flashcards";
import Quizzes from "@/components/Quizzes";
import HistoryList from "@/components/HistoryList";
import GrammarChecker from "@/components/GrammarChecker";
import Dictation from "@/components/Dictation";
import SpeechPractice from "@/components/SpeechPractice";
import Profile from "@/components/Profile";
import AIAssistant from "@/components/AIAssistant";
import Stories from "@/components/Stories";
import ReviewCenter from "@/components/ReviewCenter";
import Confetti from "@/components/Confetti";
import { useState, useRef, useEffect } from "react";
import { Sparkles, ScrollText, Brain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Dynamic Level Calculator ---
function getLevel(exp) {
  return Math.floor(exp / 200) + 1;
}

function getLevelTitle(level) {
  if (level >= 20) return "Đại Sư";
  if (level >= 10) return "Chiến Binh";
  if (level >= 5) return "Học Sinh";
  return "Lính Mới";
}

// --- Bottom Nav Config ---
const NAV_TABS = [
  { id: "home",      icon: HomeIcon,    label: "Trang chủ" },
  { id: "stories",   icon: ScrollText,  label: "Truyện AI" },
  { id: "review",    icon: Brain,       label: "Ôn tập"    },
  { id: "translate", icon: Globe2,      label: "Dịch"      },
  { id: "flashcard", icon: Layers,      label: "Thẻ học"   },
  { id: "quiz",      icon: BrainCircuit,label: "Quiz"      },
  { id: "ai",        icon: Sparkles,    label: "Hỏi AI"    },
  { id: "profile",   icon: User,        label: "Hồ sơ"    },
];

export default function Home() {
  const { user, stats, addExp, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const importRef = useRef(null);

  const level = getLevel(stats.exp);
  const expInLevel = stats.exp % 200;
  const expPercent = (expInLevel / 200) * 100;

  const [showConfetti, setShowConfetti] = useState(false);
  const prevLevelRef = useRef(level);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
      prevLevelRef.current = level;
    }
  }, [level]);

  // Import JSON data
  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (Array.isArray(data)) {
          // Note: In a real app we'd use addBookmark from db.js for each item
          // For now, updating localStorage directly with the user-specific key
          const key = `eh_bookmarks_${user.uid}`;
          const existing = JSON.parse(localStorage.getItem(key) || "[]");
          const merged = [...data, ...existing].filter(
            (item, idx, self) => idx === self.findIndex(t => (t.word || t.source) === (item.word || item.source))
          );
          localStorage.setItem(key, JSON.stringify(merged));
          alert(`✅ Đã nhập thành công ${data.length} từ vựng!`);
          window.location.reload(); // Refresh to show new data
        } else {
          alert("❌ File không hợp lệ. Vui lòng dùng file đã xuất từ hệ thống LinguHub.");
        }
      } catch {
        alert("❌ Không thể đọc file. Hãy kiểm tra định dạng JSON.");
      }
    };
    reader.readAsText(file);
  };

  // Export JSON data
  const handleExport = () => {
    if (!user) return;
    const key = `eh_bookmarks_${user.uid}`;
    const data = localStorage.getItem(key);
    if (!data || data === "[]") { alert("Chưa có từ vựng nào để xuất!"); return; }
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `english_hub_backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (user) {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center pb-24 md:pb-0">
        {/* Navbar */}
        <header className="w-full glass border-b-2 border-white/20 px-6 py-4 flex justify-between items-center sticky top-0 z-[100] transition-all duration-300">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setActiveTab("home")}>
            <div className="bg-white p-1 rounded-xl shadow-sm group-hover:scale-110 transition-transform duration-300">
              <HomeIcon className="w-8 h-8 text-[var(--color-duo-green)]" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[var(--color-duo-green)] hidden md:block drop-shadow-sm">
              LinguHub - Ngôn ngữ là thế giới của bạn
            </h1>
            <h1 className="text-2xl font-black tracking-tight text-[var(--color-duo-green)] md:hidden">
              LinguHub
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[var(--color-duo-orange)] font-bold bg-orange-50/80 backdrop-blur-md px-4 py-2 rounded-2xl border-2 border-orange-100 shadow-sm hover:scale-105 transition-transform">
              <Flame className="w-6 h-6 fill-current animate-pulse" />
              <span>{stats.streak}</span>
            </div>
            
            <div className="hidden md:flex items-center gap-4">
              {NAV_TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative text-sm font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${activeTab === tab.id ? "text-[var(--color-duo-blue)]" : "text-gray-400 hover:text-gray-600 hover:bg-white/50"}`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div layoutId="nav-pill" className="absolute inset-0 bg-white rounded-xl -z-10 shadow-sm border border-gray-100" />
                  )}
                </button>
              ))}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="relative group">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}`} alt="Avatar" className="w-11 h-11 rounded-2xl border-2 border-white shadow-sm group-hover:rotate-6 transition-transform cursor-pointer" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <button onClick={logout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="Đăng xuất">
                <LogOut className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile only: Avatar + Logout */}
            <div className="flex md:hidden items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}`} alt="Avatar" className="w-9 h-9 rounded-full border-2 border-[var(--color-duo-gray)]" />
              <button onClick={logout} className="text-gray-400 hover:text-gray-600" title="Đăng xuất">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* EXP Bar */}
        <div className="w-full max-w-4xl px-6 mt-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
              Cấp {level} · {getLevelTitle(level)}
            </span>
            <span className="text-xs font-black text-[var(--color-duo-blue)] uppercase tracking-widest">
              {expInLevel} / 200 EXP
            </span>
          </div>
          <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden border-2 border-gray-100">
            <div
              className="bg-gradient-to-r from-[var(--color-duo-blue)] to-[var(--color-duo-blue-light)] h-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(100, expPercent)}%` }}
            ></div>
          </div>
        </div>

        {/* Main Content */}
        <div className="w-full max-w-5xl p-6 mt-4 flex flex-col md:flex-row gap-8 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ duration: 0.4, cubicBezier: [0.34, 1.56, 0.64, 1] }}
              className="flex-1 flex flex-col md:flex-row gap-8 w-full"
            >
              {/* ---- TAB: Profile ---- */}
              {activeTab === "profile" && <Profile onExport={handleExport} onImport={() => importRef.current?.click()} />}

              {/* ---- TAB: Stories ---- */}
              {activeTab === "stories" && (
                <div className="flex-1">
                  <Stories />
                </div>
              )}

              {/* ---- TAB: Review ---- */}
              {activeTab === "review" && (
                <div className="flex-1">
                  <ReviewCenter />
                </div>
              )}

              {/* ---- TAB: Flashcard ---- */}
              {activeTab === "flashcard" && (
                <div className="flex-1">
                  <Flashcards />
                </div>
              )}

              {/* ---- TAB: Quiz ---- */}
              {activeTab === "quiz" && (
                <div className="flex-1">
                  <Quizzes />
                </div>
              )}
              
              {/* ---- TAB: AI Assistant ---- */}
              {activeTab === "ai" && (
                <div className="flex-1">
                  <AIAssistant />
                </div>
              )}

              {/* ---- TAB: Translate ---- */}
              {activeTab === "translate" && (
                <div className="flex-1 flex flex-col gap-6">
                  <Translator />
                  <Dictionary />
                  <GrammarChecker />
                  <HistoryList />
                </div>
              )}

              {/* ---- TAB: Home (Dashboard) ---- */}
              {activeTab === "home" && (
                <>
                  <div className="flex-1 flex flex-col gap-6">
                    <div className="card-duo p-10 text-center flex flex-col items-center bg-white/90 backdrop-blur-xl relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-2 h-full bg-[var(--color-duo-blue)]"></div>
                      <div className="bg-blue-50 p-4 rounded-3xl mb-6 group-hover:rotate-12 transition-transform duration-500">
                        <BookOpen className="w-16 h-16 text-[var(--color-duo-blue)]" />
                      </div>
                      <h2 className="text-3xl font-black mb-3 text-[var(--color-foreground)]">Tiếp tục học</h2>
                      <p className="text-gray-500 mb-8 font-medium text-lg leading-relaxed max-w-md">Bắt đầu phiên dịch và lưu từ vựng ngay hôm nay để mở khóa các danh hiệu mới!</p>
                      <div className="flex gap-6 flex-wrap justify-center">
                        <button className="btn-primary px-10 text-lg shadow-lg" onClick={() => setActiveTab("translate")}>Dịch & Tra từ</button>
                        <button className="btn-secondary px-10 text-lg shadow-lg" onClick={() => setActiveTab("flashcard")}>Ôn Flashcard</button>
                      </div>
                    </div>

                    <Translator />
                    <Dictionary />
                    <GrammarChecker />
                    <Dictation />
                    <SpeechPractice />
                  </div>

                  <div className="w-full md:w-80 flex flex-col gap-6">
                    <WordOfDay />
                    <HistoryList />

                    <div className="card-duo p-6 bg-white/60 backdrop-blur-md border border-white/40">
                      <h3 className="font-bold text-lg mb-4 text-[var(--color-foreground)] border-b-2 border-gray-100/50 pb-2 flex items-center gap-2">
                        <span className="w-2 h-6 bg-orange-400 rounded-full"></span> Quản lý Dữ liệu
                      </h3>
                      <div className="flex flex-col gap-3">
                        <button onClick={handleExport} className="btn-outline text-sm py-3 flex items-center justify-center gap-2 font-bold hover:bg-white transition-all">
                          <ArrowUpFromLine className="w-4 h-4 rotate-180" /> Tải xuống (Export)
                        </button>
                        <button onClick={() => importRef.current?.click()} className="btn-outline text-sm py-3 flex items-center justify-center gap-2 font-bold hover:bg-white transition-all">
                          <ArrowUpFromLine className="w-4 h-4" /> Phục hồi (Import)
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
        
        {showConfetti && <Confetti />}

        {/* Bottom Navigation Bar (Mobile) */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[var(--color-duo-gray)] flex md:hidden z-50 animate-slide-up">
          {NAV_TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-all ${isActive ? "text-[var(--color-duo-green)]" : "text-gray-400"}`}
              >
                <Icon className={`w-6 h-6 transition-transform ${isActive ? "scale-110" : ""}`} />
                <span className={`text-[10px] font-black uppercase tracking-wide ${isActive ? "text-[var(--color-duo-green)]" : "text-gray-400"}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </main>
    );
  }

  return <AuthPage />;
}
