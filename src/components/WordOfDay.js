"use client";

import { useEffect, useState } from "react";
import { Sparkles, Volume2, ChevronLeft, ChevronRight } from "lucide-react";

const WORDS_DB = [
  { word: "Serendipity",  pos: "noun", meaning: "Sự tình cờ may mắn",          phonetic: "/ˌserənˈdipədē/" },
  { word: "Ephemeral",    pos: "adj",  meaning: "Phù du, chóng vánh",           phonetic: "/əˈfem(ə)rəl/" },
  { word: "Luminous",     pos: "adj",  meaning: "Tỏa sáng, rực rỡ",            phonetic: "/ˈlo͞omənəs/" },
  { word: "Petrichor",    pos: "noun", meaning: "Mùi hương đất sau cơn mưa",   phonetic: "/ˈpeˌtrīkôr/" },
  { word: "Mellifluous",  pos: "adj",  meaning: "Ngọt ngào, êm tai",           phonetic: "/məˈliflo͞oəs/" },
  { word: "Solitude",     pos: "noun", meaning: "Sự cô đơn (tích cực)",        phonetic: "/ˈsälɪˌto͞od/" },
  { word: "Resilience",   pos: "noun", meaning: "Sức bật, khả năng phục hồi", phonetic: "/rɪˈzɪlɪəns/" },
  { word: "Eloquent",     pos: "adj",  meaning: "Hùng hồn, có tài ăn nói",    phonetic: "/ˈeləkwənt/" },
  { word: "Meticulous",   pos: "adj",  meaning: "Tỉ mỉ, cẩn thận",            phonetic: "/məˈtikyələs/" },
  { word: "Tenacious",    pos: "adj",  meaning: "Kiên trì, bền bỉ",            phonetic: "/təˈnāSHəs/" },
  { word: "Wanderlust",   pos: "noun", meaning: "Khao khát được xê dịch",      phonetic: "/ˈwändərˌlust/" },
  { word: "Zealous",      pos: "adj",  meaning: "Nhiệt tình, hăng hái",        phonetic: "/ˈzeləs/" },
  { word: "Introspect",   pos: "verb", meaning: "Tự soi xét, nhìn lại bản thân", phonetic: "/ˈintrəˌspekt/" },
  { word: "Benevolent",   pos: "adj",  meaning: "Nhân từ, tốt bụng",           phonetic: "/bəˈnevələnt/" },
  { word: "Diligent",     pos: "adj",  meaning: "Chăm chỉ, cần cù",            phonetic: "/ˈdiləjənt/" },
  { word: "Ambiguous",    pos: "adj",  meaning: "Mơ hồ, không rõ ràng",       phonetic: "/amˈbiɡyo͞oəs/" },
  { word: "Vivacious",    pos: "adj",  meaning: "Sôi nổi, hoạt bát",           phonetic: "/vɪˈveɪʃəs/" },
  { word: "Prudent",      pos: "adj",  meaning: "Thận trọng, khôn ngoan",      phonetic: "/ˈpro͞odnt/" },
  { word: "Euphoria",     pos: "noun", meaning: "Cảm giác hân hoan, phấn khởi", phonetic: "/yo͝oˈfôrēə/" },
  { word: "Candid",       pos: "adj",  meaning: "Thẳng thắn, chân thật",       phonetic: "/ˈkandid/" },
  { word: "Empathy",      pos: "noun", meaning: "Sự đồng cảm, thấu hiểu",     phonetic: "/ˈempəTHē/" },
  { word: "Pragmatic",    pos: "adj",  meaning: "Thực dụng, chú trọng thực tế", phonetic: "/praɡˈmadik/" },
  { word: "Auspicious",   pos: "adj",  meaning: "Tốt lành, đầy hứa hẹn",      phonetic: "/ôˈspiSHəs/" },
  { word: "Loquacious",   pos: "adj",  meaning: "Hay nói, hoạt ngôn",          phonetic: "/lōˈkwāSHəs/" },
  { word: "Fortitude",    pos: "noun", meaning: "Sức chịu đựng, tinh thần kiên cường", phonetic: "/ˈfôrtəˌt(y)o͞od/" },
  { word: "Cherish",      pos: "verb", meaning: "Trân trọng, nâng niu",        phonetic: "/ˈCHeriSH/" },
  { word: "Obscure",      pos: "adj",  meaning: "Mơ hồ, ít được biết đến",    phonetic: "/əbˈskyo͝or/" },
  { word: "Persevere",    pos: "verb", meaning: "Kiên trì theo đuổi dù khó khăn", phonetic: "/ˌpərsəˈvir/" },
  { word: "Eloquence",    pos: "noun", meaning: "Sự hùng hồn trong lời nói",  phonetic: "/ˈeləkwəns/" },
  { word: "Inquisitive",  pos: "adj",  meaning: "Hay tò mò, ham tìm hiểu",    phonetic: "/inˈkwizədiv/" },
  { word: "你好",       pos: "phrase", meaning: "Xin chào",                  phonetic: "Nǐ hǎo", lang: "zh" },
  { word: "谢谢",       pos: "phrase", meaning: "Cảm ơn",                   phonetic: "Xièxiè", lang: "zh" },
  { word: "学习",       pos: "verb",   meaning: "Học tập",                  phonetic: "Xuéxí", lang: "zh" },
  { word: "朋友",       pos: "noun",   meaning: "Bạn bè",                  phonetic: "Péngyǒu", lang: "zh" },
  { word: "世界",       pos: "noun",   meaning: "Thế giới",                  phonetic: "Shìjiè", lang: "zh" },
];

export default function WordOfDay() {
  const [index, setIndex] = useState(0);
  const [todaysWord, setTodaysWord] = useState(null);

  useEffect(() => {
    // Pseudo-random: shuffle index based on day of year
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const startIdx = (dayOfYear + 2) % WORDS_DB.length; // Shifted to potentially show Chinese soon
    setIndex(startIdx);
    setTodaysWord(WORDS_DB[startIdx]);
  }, []);

  const go = (dir) => {
    const next = (index + dir + WORDS_DB.length) % WORDS_DB.length;
    setIndex(next);
    setTodaysWord(WORDS_DB[next]);
  };

  const playAudio = () => {
    if (!todaysWord || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(todaysWord.word);
    utterance.lang = todaysWord.lang === "zh" ? "zh-CN" : "en-US";
    window.speechSynthesis.speak(utterance);
  };

  if (!todaysWord) return null;

  return (
    <div className="card-duo p-6 bg-gradient-to-br from-[var(--color-duo-orange)] to-[#ffaf33] text-white border-none relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-40">
        <Sparkles className="w-16 h-16 text-white" />
      </div>

      <h3 className="font-extrabold text-base mb-2 z-10 relative uppercase tracking-wider text-orange-100">
        Từ vựng hôm nay
      </h3>

      <div className="z-10 relative">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-black">{todaysWord.word}</h2>
          <button onClick={playAudio} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors" title="Phát âm">
            <Volume2 className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="mt-1 text-orange-100 font-medium text-sm">
          {todaysWord.phonetic} <span className="italic ml-2 opacity-80">({todaysWord.pos})</span>
        </div>

        <p className="mt-4 text-xl font-bold bg-black/10 inline-block px-3 py-1 rounded-xl">
          {todaysWord.meaning}
        </p>
      </div>

      {/* Prev / Next quick navigation */}
      <div className="flex items-center justify-between mt-5 z-10 relative">
        <button onClick={() => go(-1)} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <span className="text-xs font-black text-orange-100 uppercase tracking-widest">{index + 1} / {WORDS_DB.length}</span>
        <button onClick={() => go(1)} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>
    </div>
  );
}
