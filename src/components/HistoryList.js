"use client";

import { useEffect, useState } from "react";
import { History, Trash2, Clock, X } from "lucide-react";
import { getHistory, db, deleteHistory, clearHistory } from "@/services/db";
import { useAuth } from "@/context/AuthContext";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";

export default function HistoryList() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const isMock = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.includes("Dummy");
    
    if (isMock) {
        const loadHistory = async () => {
            const data = await getHistory(user.uid);
            setHistory(data.slice(0, 5));
            setIsLoading(false);
        };
        loadHistory();
        const interval = setInterval(loadHistory, 3000);
        return () => clearInterval(interval);
    } else {
        const q = query(
            collection(db, "history"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).slice(0, 5));
            setIsLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);

  const handleDelete = async (id) => {
    if (!confirm("Xóa mục này khỏi lịch sử?")) return;
    await deleteHistory(user.uid, id);
    // Real-time listener will handle UI update for Firebase
    // Mock needs manual reload or wait for interval
    if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.includes("Dummy")) {
        setHistory(history.filter(h => h.id !== id));
    }
  };

  const handleClearAll = async () => {
    if (!confirm("Xóa toàn bộ lịch sử tra cứu? Thao tác này không thể hoàn tác.")) return;
    await clearHistory(user.uid);
    setHistory([]);
  };

  if (isLoading) return <div className="text-center py-4 text-gray-400 font-medium tracking-wide animate-pulse">Đang tải lịch sử...</div>;

  return (
    <div className="card-duo p-6">
      <div className="flex justify-between items-center mb-4 border-b-2 border-gray-100 pb-2">
        <h3 className="font-bold text-lg text-[var(--color-foreground)] flex items-center gap-2">
          <Clock className="w-5 h-5 text-[var(--color-duo-blue)]" />
          Lịch sử tra cứu
        </h3>
        {history.length > 0 && (
          <button 
            onClick={handleClearAll}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Xóa tất cả"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <div className="flex flex-col gap-3">
        {history.length > 0 ? (
          history.map((item) => (
            <div key={item.id} className="bg-gray-50 p-3 rounded-xl border-2 border-[var(--color-duo-gray)] flex flex-col gap-1 hover:border-[var(--color-duo-blue-light)] transition-colors group relative">
              <button 
                onClick={() => handleDelete(item.id)}
                className="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="flex justify-between items-start pr-6">
                <span className="font-bold text-sm text-[var(--color-foreground)] line-clamp-1">{item.source}</span>
                <span className="text-[10px] font-bold text-gray-300 uppercase px-1.5 py-0.5 bg-gray-100 rounded-md shrink-0 ml-2">{item.sourceLang} → {item.targetLang}</span>
              </div>
              <span className="text-sm text-gray-500 line-clamp-1">{item.translated}</span>
            </div>
          ))
        ) : (
          <p className="text-center py-4 text-gray-400 text-sm font-medium">Chưa có lịch sử nào.</p>
        )}
      </div>

      {history.length >= 5 && (
        <button className="w-full text-center text-xs font-bold text-[var(--color-duo-blue)] mt-4 uppercase tracking-widest hover:text-[var(--color-duo-blue-dark)] transition-colors">
          Xem toàn bộ lịch sử
        </button>
      )}
    </div>
  );
}
