"use client";

import { useState } from "react";
import { CheckCircle, AlertCircle, Loader2, Wand2 } from "lucide-react";

export default function GrammarChecker() {
  const [text, setText] = useState("");
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const checkGrammar = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError("");
    setMatches([]);

    try {
      const response = await fetch("https://api.languagetoolplus.com/v2/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          text: text,
          language: "en-US",
        }),
      });

      if (!response.ok) throw new Error("Không thể kết nối với dịch vụ kiểm tra ngữ pháp.");

      const data = await response.json();
      setMatches(data.matches || []);
      if (data.matches?.length === 0) {
        alert("Chúc mừng! Không tìm thấy lỗi ngữ pháp nào.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const applySuggestion = (offset, length, suggestion) => {
    const newText = text.substring(0, offset) + suggestion + text.substring(offset + length);
    setText(newText);
    // Refresh matches after apply (simplified: clear them)
    setMatches([]);
  };

  return (
    <div className="card-duo p-6 mt-6 w-full max-w-4xl mx-auto border-t-8 border-t-[var(--color-duo-green)]">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-[var(--color-foreground)]">
        <Wand2 className="w-6 h-6 text-[var(--color-duo-green)]" />
        Kiểm tra Ngữ pháp (Grammar Checker)
      </h3>

      <div className="flex flex-col gap-4">
        <div className="relative">
          <textarea
            className="w-full h-48 p-4 bg-gray-50 border-2 border-[var(--color-duo-gray)] rounded-2xl outline-none focus:border-[var(--color-duo-green)] transition-all font-medium text-lg resize-none"
            placeholder="Nhập đoạn văn tiếng Anh cần kiểm tra..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {text.length > 0 && (
            <div className="absolute bottom-4 right-4 text-sm font-bold text-gray-400">
              {text.split(/\s+/).filter(w => w).length} từ
            </div>
          )}
        </div>

        <button
          onClick={checkGrammar}
          disabled={isLoading || !text.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
        >
          {isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>Kiểm tra ngay</>
          )}
        </button>

        {error && (
          <div className="p-4 bg-red-50 text-red-500 rounded-xl flex items-center gap-2 border-2 border-red-100">
            <AlertCircle className="w-5 h-5" />
            <span className="font-bold text-sm">{error}</span>
          </div>
        )}

        {matches.length > 0 && (
          <div className="mt-4 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2">
            <h4 className="font-bold text-gray-500 uppercase tracking-widest text-sm">
              Phát hiện {matches.length} vấn đề:
            </h4>
            <div className="flex flex-col gap-3">
              {matches.map((match, idx) => (
                <div key={idx} className="bg-white border-2 border-orange-100 p-4 rounded-xl shadow-sm">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-400 mt-1 shrink-0" />
                    <div className="flex-1">
                      <p className="text-gray-800 font-medium mb-2">{match.message}</p>
                      <div className="flex flex-wrap gap-2">
                        {match.replacements.slice(0, 3).map((rep, rIdx) => (
                          <button
                            key={rIdx}
                            onClick={() => applySuggestion(match.offset, match.length, rep.value)}
                            className="bg-green-50 text-[var(--color-duo-green)] px-3 py-1 rounded-lg font-bold text-sm border-2 border-green-100 hover:bg-green-100 transition-colors"
                          >
                            {rep.value}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-gray-400 italic">
                        "...{text.substring(Math.max(0, match.offset - 10), match.offset)}
                        <span className="bg-orange-100 text-orange-700 px-1 font-bold underline">
                          {text.substring(match.offset, match.offset + match.length)}
                        </span>
                        {text.substring(match.offset + match.length, match.offset + match.length + 10)}..."
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
