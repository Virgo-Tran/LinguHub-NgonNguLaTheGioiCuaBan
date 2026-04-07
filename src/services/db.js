import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, where, orderBy, doc, setDoc, getDoc } from "firebase/firestore";

// Re-export db so components can import it from services/db
export { db };

const isMock = () =>
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.includes("Dummy");

// ─── User-specific localStorage keys ────────────────────────────────────────
const key = (userId, type) => `eh_${type}_${userId}`;

// ─── BOOKMARKS ───────────────────────────────────────────────────────────────
export const addBookmark = async (userId, wordData) => {
  if (!userId) return null;

  if (isMock()) {
    const bookmarks = JSON.parse(localStorage.getItem(key(userId, "bookmarks")) || "[]");
    const newItem = { id: Date.now().toString(), userId, createdAt: new Date().toISOString(), ...wordData };
    localStorage.setItem(key(userId, "bookmarks"), JSON.stringify([newItem, ...bookmarks]));
    return newItem.id;
  }

  try {
    const docRef = await addDoc(collection(db, "bookmarks"), {
      userId, ...wordData, createdAt: new Date()
    });
    return docRef.id;
  } catch (error) {
    console.error("Lỗi khi thêm Bookmark:", error);
    return null;
  }
};

export const getBookmarks = async (userId) => {
  if (!userId) return [];

  if (isMock()) {
    return JSON.parse(localStorage.getItem(key(userId, "bookmarks")) || "[]");
  }

  try {
    const q = query(
      collection(db, "bookmarks"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Lỗi khi lấy Bookmarks:", error);
    return [];
  }
};

export const deleteBookmark = async (userId, bookmarkId) => {
  if (!userId || !bookmarkId) return;

  if (isMock()) {
    const bookmarks = JSON.parse(localStorage.getItem(key(userId, "bookmarks")) || "[]");
    const updated = bookmarks.filter(b => b.id !== bookmarkId);
    localStorage.setItem(key(userId, "bookmarks"), JSON.stringify(updated));
    return;
  }

  try {
    const { deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "bookmarks", bookmarkId));
  } catch (error) {
    console.error("Lỗi khi xóa Bookmark:", error);
  }
};

export const updateBookmark = async (userId, bookmarkId, updates) => {
  if (!userId || !bookmarkId) return;

  if (isMock()) {
    const bookmarks = JSON.parse(localStorage.getItem(key(userId, "bookmarks")) || "[]");
    const updated = bookmarks.map(b => b.id === bookmarkId ? { ...b, ...updates } : b);
    localStorage.setItem(key(userId, "bookmarks"), JSON.stringify(updated));
    return;
  }

  try {
    await setDoc(doc(db, "bookmarks", bookmarkId), updates, { merge: true });
  } catch (error) {
    console.error("Lỗi khi cập nhật Bookmark:", error);
  }
};

// ─── HISTORY ─────────────────────────────────────────────────────────────────
export const addHistory = async (userId, source, translated, sourceLang, targetLang) => {
  if (!userId) return;

  if (isMock()) {
    const history = JSON.parse(localStorage.getItem(key(userId, "history")) || "[]");
    const newItem = { id: Date.now().toString(), userId, source, translated, sourceLang, targetLang, createdAt: new Date().toISOString() };
    localStorage.setItem(key(userId, "history"), JSON.stringify([newItem, ...history].slice(0, 100)));
    return;
  }

  try {
    await addDoc(collection(db, "history"), {
      userId, source, translated, sourceLang, targetLang, createdAt: new Date()
    });
  } catch (error) {
    console.error("Lỗi khi thêm History:", error);
  }
};

export const getHistory = async (userId) => {
  if (!userId) return [];

  if (isMock()) {
    return JSON.parse(localStorage.getItem(key(userId, "history")) || "[]");
  }

  try {
    const q = query(
      collection(db, "history"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Lỗi khi lấy History:", error);
    return [];
  }
};

export const deleteHistory = async (userId, historyId) => {
  if (!userId || !historyId) return;

  if (isMock()) {
    const history = JSON.parse(localStorage.getItem(key(userId, "history")) || "[]");
    const updated = history.filter(h => h.id !== historyId);
    localStorage.setItem(key(userId, "history"), JSON.stringify(updated));
    return;
  }

  try {
    const { deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "history", historyId));
  } catch (error) {
    console.error("Lỗi khi xóa History:", error);
  }
};

export const clearHistory = async (userId) => {
  if (!userId) return;

  if (isMock()) {
    localStorage.removeItem(key(userId, "history"));
    return;
  }

  try {
    const { writeBatch } = await import("firebase/firestore");
    const q = query(collection(db, "history"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach(d => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    console.error("Lỗi khi xóa sạch History:", error);
  }
};

// ─── USER STATS ───────────────────────────────────────────────────────────────
export const getUserStats = async (userId) => {
  const defaultStats = { exp: 0, streak: 1, lastLogin: new Date().toISOString() };
  if (!userId) return defaultStats;

  if (isMock()) {
    const stats = JSON.parse(localStorage.getItem(key(userId, "stats")) || "null");
    return stats || defaultStats;
  }

  try {
    const snap = await getDoc(doc(db, "user_stats", userId));
    if (snap.exists()) return snap.data();
    return defaultStats;
  } catch {
    return defaultStats;
  }
};

export const updateUserStats = async (userId, newStats) => {
  if (!userId) return;

  if (isMock()) {
    localStorage.setItem(key(userId, "stats"), JSON.stringify(newStats));
    return;
  }

  try {
    await setDoc(doc(db, "user_stats", userId), newStats, { merge: true });
  } catch (error) {
    console.error("Lỗi khi cập nhật Stats:", error);
  }
};

// ─── MOCK ACCOUNT STORE (chỉ dùng khi không có Firebase thật) ────────────────
export const mockAccounts = {
  getAll: () => JSON.parse(localStorage.getItem("eh_accounts") || "[]"),

  create: ({ uid, email, password, displayName, photoURL }) => {
    const accounts = mockAccounts.getAll();
    const exists = accounts.find(a => a.email === email);
    if (exists) throw new Error("Email này đã được đăng ký.");
    const newAccount = { uid, email, password, displayName, photoURL: photoURL || null };
    localStorage.setItem("eh_accounts", JSON.stringify([...accounts, newAccount]));
    return newAccount;
  },

  findByEmail: (email) => {
    return mockAccounts.getAll().find(a => a.email === email) || null;
  },

  updateProfile: (uid, updates) => {
    const accounts = mockAccounts.getAll().map(a =>
      a.uid === uid ? { ...a, ...updates } : a
    );
    localStorage.setItem("eh_accounts", JSON.stringify(accounts));
  }
};
