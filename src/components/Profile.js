import { useAuth } from "@/context/AuthContext";
import { User, Trophy, Flame, Zap, Award, Download, Upload, BookMarked, Star, Shield, Swords, Trash2, Edit3, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getBookmarks, deleteBookmark, updateBookmark } from "@/services/db";
import { motion, AnimatePresence } from "framer-motion";

// Badge system based on EXP milestones
function getBadge(level) {
  if (level >= 20) return { label: "Đại Sư", icon: Swords, color: "text-purple-600 bg-purple-50 border-purple-100" };
  if (level >= 10) return { label: "Chiến Binh", icon: Shield, color: "text-blue-600 bg-blue-50 border-blue-100" };
  if (level >= 5)  return { label: "Học Sinh", icon: Star,   color: "text-yellow-600 bg-yellow-50 border-yellow-100" };
  return            { label: "Lính Mới",   icon: Zap,    color: "text-green-600 bg-green-50 border-green-100"  };
}

function getLevel(exp) {
  return Math.floor(exp / 200) + 1;
}

export default function Profile({ onExport, onImport }) {
  const { user, stats } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ tag: "", note: "" });

  const loadBookmarks = async () => {
    if (user) {
      const b = await getBookmarks(user.uid);
      setBookmarks(b || []);
    }
  };

  useEffect(() => {
    loadBookmarks();
  }, [user]);

  const handleDelete = async (id) => {
    if (!confirm("Xóa từ vựng này khỏi bộ sưu tập?")) return;
    await deleteBookmark(user.uid, id);
    setBookmarks(bookmarks.filter(b => b.id !== id));
  };

  const startEdit = (b) => {
    setEditingId(b.id);
    setEditData({ tag: b.tag || "Giao tiếp", note: b.note || "" });
  };

  const saveEdit = async (id) => {
    await updateBookmark(user.uid, id, editData);
    setBookmarks(bookmarks.map(b => b.id === id ? { ...b, ...editData } : b));
    setEditingId(null);
  };

  if (!user) return null;

  const level   = getLevel(stats.exp);
  const badge   = getBadge(level);
  const BadgeIcon = badge.icon;
  const expInLevel  = stats.exp % 200;
  const expPercent  = Math.min(100, (expInLevel / 200) * 100);

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full animate-in fade-in duration-500">
      <div className="card-duo p-8">
        {/* User Header */}
        <div className="flex flex-col md:flex-row items-center gap-8 border-b-2 border-gray-100 pb-8">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=58cc02&color=fff`}
              alt="Avatar"
              className="w-32 h-32 rounded-full border-4 border-[var(--color-duo-gray)] shadow-sm"
            />
            <div className="absolute bottom-0 right-0 bg-[var(--color-duo-green)] p-2 rounded-full border-4 border-white">
              <Zap className="w-5 h-5 text-white fill-current" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-black text-[var(--color-foreground)]">{user.displayName || "Người học tâm huyết"}</h2>
            <p className="text-gray-400 font-bold mb-4">{user.email}</p>

            {/* Badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-bold text-sm mb-3 ${badge.color}`}>
              <BadgeIcon className="w-4 h-4" />
              <span>{badge.label}</span>
            </div>

            {/* Level EXP Bar */}
            <div className="mt-2">
              <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
                <span>Cấp {level}</span>
                <span>{expInLevel} / 200 EXP</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden border border-gray-100">
                <div
                  className="bg-gradient-to-r from-[var(--color-duo-blue)] to-[var(--color-duo-blue-light)] h-full transition-all duration-1000"
                  style={{ width: `${expPercent}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
              <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-xl border-2 border-orange-100 font-bold">
                <Flame className="w-5 h-5 fill-current" />
                <span>{stats.streak} Ngày học</span>
              </div>
              <div className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl border-2 border-blue-100 font-bold">
                <Trophy className="w-5 h-5" />
                <span>Cấp {level}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-gray-50 p-6 rounded-2xl border-2 border-[var(--color-duo-gray)] flex flex-col items-center text-center">
            <Award className="w-10 h-10 text-[var(--color-duo-orange)] mb-2" />
            <span className="text-3xl font-black">{stats.exp}</span>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Tổng EXP</span>
          </div>
          <div className="bg-gray-50 p-6 rounded-2xl border-2 border-[var(--color-duo-gray)] flex flex-col items-center text-center">
            <BookMarked className="w-10 h-10 text-[var(--color-duo-green)] mb-2" />
            <span className="text-3xl font-black">{bookmarks.length}</span>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Từ đã lưu</span>
          </div>
          <div className="bg-gray-50 p-6 rounded-2xl border-2 border-[var(--color-duo-gray)] flex flex-col items-center text-center">
            <Flame className="w-10 h-10 text-[var(--color-duo-orange)] mb-2 fill-current" />
            <span className="text-3xl font-black">{stats.streak}</span>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Streak ngày</span>
          </div>
        </div>

        {/* Data Management */}
        <div className="mt-8 pt-8 border-t-2 border-gray-100">
          <h4 className="font-bold text-lg mb-4 text-gray-500 uppercase tracking-wider">Hệ thống Dữ liệu</h4>
          <div className="flex flex-col md:flex-row gap-4">
            <button onClick={onExport} className="btn-outline flex-1 flex items-center justify-center gap-2 py-3">
              <Download className="w-5 h-5" /> Tải dữ liệu (.json)
            </button>
            <button onClick={onImport} className="btn-outline flex-1 flex items-center justify-center gap-2 py-3">
              <Upload className="w-5 h-5" /> Khôi phục dữ liệu
            </button>
          </div>
        </div>
      </div>

      {/* Bookmark Management Section - CRUD FULL */}
      <div className="card-duo p-8">
        <h3 className="text-2xl font-black mb-6 text-[var(--color-foreground)] flex items-center gap-2">
          <BookMarked className="w-7 h-7 text-[var(--color-duo-green)]" /> 
          Quản lý Từ vựng (CRUD)
        </h3>

        <div className="flex flex-col gap-4">
          {bookmarks.length > 0 ? (
            bookmarks.map((b) => (
              <div key={b.id} className="bg-white border-2 border-gray-100 rounded-2xl p-5 hover:border-[var(--color-duo-blue-light)] transition-all group">
                {editingId === b.id ? (
                  <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xl font-black text-[var(--color-duo-blue)]">{b.word || b.source}</h4>
                      <div className="flex gap-2">
                        <button onClick={() => saveEdit(b.id)} className="p-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors">
                          <Save className="w-5 h-5" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-2 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 pl-1">Phân loại</label>
                        <select 
                          value={editData.tag} 
                          onChange={(e) => setEditData({...editData, tag: e.target.value})}
                          className="bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-2 outline-none focus:border-[var(--color-duo-blue)] font-bold text-sm"
                        >
                          <option value="Giao tiếp">Giao tiếp</option>
                          <option value="Công việc">Công việc</option>
                          <option value="Du lịch">Du lịch</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 pl-1">Ghi chú</label>
                        <input 
                          type="text" 
                          value={editData.note}
                          onChange={(e) => setEditData({...editData, note: e.target.value})}
                          className="bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-2 outline-none focus:border-[var(--color-duo-blue)] font-bold text-sm"
                          placeholder="Nhập ghi chú mới..."
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="text-xl font-black text-gray-800">{b.word || b.source}</h4>
                        <span className="px-2 py-0.5 bg-blue-50 text-[var(--color-duo-blue)] text-[10px] font-black uppercase rounded-md border border-blue-100">
                          {b.tag || "Chưa phân loại"}
                        </span>
                      </div>
                      <p className="text-gray-500 font-bold">{b.meaning || b.translation}</p>
                      {b.note && <p className="text-xs text-gray-400 mt-2 italic">Ghi chú: {b.note}</p>}
                    </div>
                    
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(b)} className="p-2.5 text-gray-400 hover:text-[var(--color-duo-blue)] hover:bg-blue-50 rounded-xl transition-all" title="Sửa">
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(b.id)} className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="Xóa">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-bold">Chưa có từ vựng nào được lưu. Hãy tra từ và nhấn "Lưu"!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
