"use client";

import { useState } from "react";
import { BookA, Search, Volume2, Play } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Dictionary() {
  const { addExp } = useAuth();
  const [word, setWord] = useState("");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!word.trim()) return;
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word.trim()}`);
      if (!res.ok) {
        throw new Error("Không tìm thấy từ này trong từ điển tiếng Anh.");
      }
      const data = await res.json();
      setResult(data[0]);
      addExp(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const playAudio = (audioUrl) => {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    audio.play();
  };

  return (
    <div className="card-duo p-6 w-full mt-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-[var(--color-foreground)]">
        <BookA className="w-6 h-6 text-[var(--color-duo-orange)]" />
        Từ điển Tiếng Anh
      </h3>
      
      <div className="flex gap-2 mb-6">
        <input 
          type="text" 
          placeholder="Nhập từ tiếng Anh cần tra..." 
          className="flex-1 bg-gray-100 border-2 border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[var(--color-duo-orange)] focus:bg-white transition-all font-bold text-lg"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button 
          className="btn-primary !bg-[var(--color-duo-orange)] !border-[var(--color-duo-orange-dark)] hover:!bg-[#ffaf33] px-6"
          onClick={handleSearch}
          disabled={isLoading}
        >
          {isLoading ? "Đang tra..." : <Search className="w-5 h-5 mx-2" />}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-500 rounded-xl font-medium border-2 border-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-4 mb-4 border-b-2 border-gray-100 pb-4">
            <h2 className="text-4xl font-extrabold text-[var(--color-foreground)]">
              {result.word}
            </h2>
            <span className="text-xl text-gray-500 font-medium">
              {result.phonetic}
            </span>
            
            {result.phonetics.find(p => p.audio) && (
              <button 
                onClick={() => playAudio(result.phonetics.find(p => p.audio).audio)}
                className="p-3 bg-[var(--color-duo-blue-light)] text-[var(--color-duo-blue-dark)] rounded-full hover:scale-110 active:scale-95 transition-transform"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-6">
            {result.meanings.map((meaning, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-xl border-2 border-[var(--color-duo-gray)]">
                <h4 className="font-bold text-[var(--color-duo-blue)] mb-2 italic">
                  {meaning.partOfSpeech}
                </h4>
                <ul className="list-disc pl-5 flex flex-col gap-3">
                  {meaning.definitions.slice(0, 3).map((def, idx) => (
                    <li key={idx} className="text-gray-700">
                      <p className="font-medium">{def.definition}</p>
                      {def.example && (
                        <p className="text-gray-500 text-sm mt-1 italic">"{def.example}"</p>
                      )}
                    </li>
                  ))}
                </ul>
                
                {meaning.synonyms.length > 0 && (
                  <div className="mt-4 flex gap-2 items-center flex-wrap">
                    <span className="font-bold text-sm text-gray-400">Từ đồng nghĩa:</span>
                    {meaning.synonyms.slice(0, 5).map((syn, idx) => (
                      <span key={idx} className="bg-white border-2 border-[var(--color-duo-gray)] px-2 py-1 rounded-lg text-sm font-bold text-gray-600">
                        {syn}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
