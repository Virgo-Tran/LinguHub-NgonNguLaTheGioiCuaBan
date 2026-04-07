"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, googleProvider } from "@/lib/firebase";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { getUserStats, updateUserStats, mockAccounts } from "@/services/db";

const AuthContext = createContext();

const isMock = () =>
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.includes("Dummy");

// Lưu/lấy user phiên mock trong sessionStorage
const MOCK_SESSION_KEY = "eh_mock_session";
const getMockSession = () => {
  try { return JSON.parse(sessionStorage.getItem(MOCK_SESSION_KEY)); }
  catch { return null; }
};
const setMockSession = (user) => {
  if (user) sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
  else sessionStorage.removeItem(MOCK_SESSION_KEY);
};

function buildStreakStats(userStats) {
  const today = new Date().toDateString();
  const lastLogin = new Date(userStats.lastLogin).toDateString();
  if (today === lastLogin) return userStats;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const newStreak = lastLogin === yesterday.toDateString()
    ? userStats.streak + 1
    : 1;

  return { ...userStats, streak: newStreak, lastLogin: new Date().toISOString() };
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats]     = useState({ exp: 0, streak: 1, lastLogin: new Date().toISOString() });
  const [authError, setAuthError] = useState("");

  // ── Load user on mount ──────────────────────────────────────────────────────
  useEffect(() => {
    if (isMock()) {
      const session = getMockSession();
      if (session) {
        setUser(session);
        getUserStats(session.uid).then((s) => {
          const updated = buildStreakStats(s);
          setStats(updated);
          if (updated.streak !== s.streak || updated.lastLogin !== s.lastLogin) {
            updateUserStats(session.uid, updated);
          }
        });
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const s = await getUserStats(firebaseUser.uid);
        const updated = buildStreakStats(s);
        setStats(updated);
        if (updated.streak !== s.streak) {
          updateUserStats(firebaseUser.uid, updated);
        }
      } else {
        setUser(null);
        setStats({ exp: 0, streak: 1, lastLogin: new Date().toISOString() });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const toUserObj = (acc) => ({
    uid: acc.uid,
    email: acc.email,
    displayName: acc.displayName || acc.email.split("@")[0],
    photoURL: acc.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.displayName || acc.email)}&background=58cc02&color=fff`,
  });

  const loadStatsForUser = async (uid) => {
    const s = await getUserStats(uid);
    const updated = buildStreakStats(s);
    setStats(updated);
    if (updated.streak !== s.streak) updateUserStats(uid, updated);
  };

  // ── Đăng nhập Google ────────────────────────────────────────────────────────
  const loginWithGoogle = async () => {
    setAuthError("");
    try {
      if (isMock()) {
        const uid = "google_guest_001";
        const acc = {
          uid,
          email: "guest@linguhub.local",
          displayName: "Guest Learner",
          photoURL: "https://ui-avatars.com/api/?name=Guest+Learner&background=58cc02&color=fff",
        };
        // Ensure account exists in mock store
        try { mockAccounts.create({ ...acc, password: null }); } catch {}
        setMockSession(acc);
        setUser(acc);
        await loadStatsForUser(uid);
        return { success: true };
      }
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      await loadStatsForUser(result.user.uid);
      return { success: true };
    } catch (error) {
      const msg = friendlyError(error.code);
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // ── Đăng nhập Email/Password ─────────────────────────────────────────────
  const loginWithEmail = async (email, password) => {
    setAuthError("");
    try {
      if (isMock()) {
        const acc = mockAccounts.findByEmail(email);
        if (!acc) throw { code: "auth/user-not-found" };
        if (acc.password !== password) throw { code: "auth/wrong-password" };
        const userObj = toUserObj(acc);
        setMockSession(userObj);
        setUser(userObj);
        await loadStatsForUser(acc.uid);
        return { success: true };
      }
      const result = await signInWithEmailAndPassword(auth, email, password);
      setUser(result.user);
      await loadStatsForUser(result.user.uid);
      return { success: true };
    } catch (error) {
      const msg = friendlyError(error.code);
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // ── Đăng ký tài khoản mới ────────────────────────────────────────────────
  const registerWithEmail = async (email, password, displayName) => {
    setAuthError("");
    try {
      if (isMock()) {
        const uid = "user_" + Date.now();
        mockAccounts.create({ uid, email, password, displayName });
        const userObj = toUserObj({ uid, email, displayName });
        setMockSession(userObj);
        setUser(userObj);
        const initStats = { exp: 0, streak: 1, lastLogin: new Date().toISOString() };
        setStats(initStats);
        updateUserStats(uid, initStats);
        return { success: true };
      }
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName });
      setUser({ ...result.user, displayName });
      const initStats = { exp: 0, streak: 1, lastLogin: new Date().toISOString() };
      setStats(initStats);
      updateUserStats(result.user.uid, initStats);
      return { success: true };
    } catch (error) {
      const msg = friendlyError(error.code);
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // ── Quên mật khẩu ───────────────────────────────────────────────────────
  const resetPassword = async (email) => {
    setAuthError("");
    try {
      if (isMock()) {
        const acc = mockAccounts.findByEmail(email);
        if (!acc) throw { code: "auth/user-not-found" };
        // In mock, just return success message
        return { success: true, message: "Kiểm tra email của bạn (chế độ thử nghiệm: mật khẩu không được gửi)." };
      }
      await sendPasswordResetEmail(auth, email);
      return { success: true, message: "Email đặt lại mật khẩu đã được gửi!" };
    } catch (error) {
      const msg = friendlyError(error.code);
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // ── Đăng xuất ────────────────────────────────────────────────────────────
  const logout = async () => {
    if (isMock()) {
      setMockSession(null);
      setUser(null);
      setStats({ exp: 0, streak: 1, lastLogin: new Date().toISOString() });
      return;
    }
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
    }
  };

  // ── Thêm EXP ─────────────────────────────────────────────────────────────
  const addExp = (amount) => {
    if (!user) return;
    const newStats = { ...stats, exp: stats.exp + amount };
    setStats(newStats);
    updateUserStats(user.uid, newStats);
  };

  return (
    <AuthContext.Provider value={{
      user, stats, loading, authError, setAuthError,
      loginWithGoogle, loginWithEmail, registerWithEmail,
      resetPassword, logout, addExp,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// ── Human-readable Firebase errors ──────────────────────────────────────────
function friendlyError(code) {
  const map = {
    "auth/user-not-found":         "Email này chưa được đăng ký.",
    "auth/wrong-password":         "Mật khẩu không đúng.",
    "auth/email-already-in-use":   "Email này đã được dùng để đăng ký.",
    "auth/weak-password":          "Mật khẩu phải có ít nhất 6 ký tự.",
    "auth/invalid-email":          "Email không hợp lệ.",
    "auth/too-many-requests":      "Quá nhiều lần thử. Hãy thử lại sau.",
    "auth/popup-closed-by-user":   "Bạn đã đóng cửa sổ đăng nhập.",
    "auth/network-request-failed": "Lỗi mạng. Kiểm tra kết nối internet.",
    "auth/invalid-credential":     "Email hoặc mật khẩu không đúng.",
  };
  return map[code] || "Đã xảy ra lỗi. Vui lòng thử lại.";
}
