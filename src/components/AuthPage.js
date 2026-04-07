"use client";

import { useState } from "react";
import {
  Globe2, Mail, Lock, User, Eye, EyeOff, ArrowRight,
  LogIn, UserPlus, KeyRound, CheckCircle, AlertCircle
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// Google SVG icon
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 48 48" fill="none">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 2.9l5.7-5.7C34.5 6.5 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.8 1.1 8 2.9l5.7-5.7C34.5 6.5 29.5 4 24 4 16.4 4 9.9 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.3l-6.2-5.3C29.3 35.3 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.8 39.6 16.4 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.3 4.1-4.3 5.4l6.2 5.3C43 35 44 30 44 24c0-1.3-.1-2.7-.4-3.9z"/>
  </svg>
);

// ─── Reusable Input ──────────────────────────────────────────────────────────
function AuthInput({ icon: Icon, type = "text", placeholder, value, onChange, error }) {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="relative">
      <div className={`flex items-center gap-3 bg-white border-2 rounded-xl px-4 py-3 transition-all ${error ? "border-red-400" : "border-[var(--color-duo-gray)] focus-within:border-[var(--color-duo-blue)]"}`}>
        <Icon className="w-5 h-5 text-gray-400 shrink-0" />
        <input
          type={isPassword && showPass ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="flex-1 outline-none bg-transparent font-semibold text-gray-800 placeholder:text-gray-400 placeholder:font-normal"
          autoComplete={isPassword ? "current-password" : type === "email" ? "email" : "on"}
        />
        {isPassword && (
          <button type="button" onClick={() => setShowPass(s => !s)} className="text-gray-400 hover:text-gray-600">
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="text-red-500 text-xs font-semibold mt-1 pl-1">{error}</p>}
    </div>
  );
}

// ─── Login Form ──────────────────────────────────────────────────────────────
function LoginForm({ onSwitch, onForgot }) {
  const { loginWithEmail, loginWithGoogle, authError, setAuthError } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState("");
  const [errors, setErrors]     = useState({});

  const validate = () => {
    const e = {};
    if (!email.trim())    e.email    = "Vui lòng nhập email.";
    if (!password)        e.password = "Vui lòng nhập mật khẩu.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading("email");
    await loginWithEmail(email, password);
    setLoading("");
  };

  const handleGoogle = async () => {
    setLoading("google");
    await loginWithGoogle();
    setLoading("");
  };

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-4 w-full animate-in fade-in slide-in-from-right-4 duration-300">
      <h2 className="text-2xl font-black text-gray-800">Đăng nhập</h2>
      <p className="text-gray-400 font-medium -mt-2 text-sm">Chào mừng trở lại! Tiếp tục hành trình học tập.</p>

      <button
        type="button"
        onClick={handleGoogle}
        disabled={!!loading}
        className="flex items-center justify-center gap-3 bg-white border-2 border-gray-200 rounded-xl py-3 font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[.98]"
      >
        <GoogleIcon />
        {loading === "google" ? "Đang kết nối..." : "Tiếp tục với Google"}
      </button>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">hoặc</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <AuthInput icon={Mail} type="email" placeholder="Địa chỉ email" value={email} onChange={e => { setEmail(e.target.value); setAuthError(""); }} error={errors.email} />
      <AuthInput icon={Lock} type="password" placeholder="Mật khẩu" value={password} onChange={e => { setPassword(e.target.value); setAuthError(""); }} error={errors.password} />

      <button type="button" onClick={onForgot} className="text-sm font-bold text-[var(--color-duo-blue)] text-right hover:underline -mt-2">
        Quên mật khẩu?
      </button>

      {authError && (
        <div className="flex items-center gap-2 bg-red-50 border-2 border-red-100 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="text-red-600 text-sm font-semibold">{authError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!!loading}
        className="btn-primary py-4 text-lg flex items-center justify-center gap-2 mt-1"
      >
        {loading === "email" ? "Đang đăng nhập..." : <><LogIn className="w-5 h-5" /> Đăng nhập</>}
      </button>

      <p className="text-center text-sm text-gray-500 font-medium">
        Chưa có tài khoản?{" "}
        <button type="button" onClick={onSwitch} className="text-[var(--color-duo-green)] font-black hover:underline">
          Đăng ký ngay
        </button>
      </p>
    </form>
  );
}

// ─── Register Form ───────────────────────────────────────────────────────────
function RegisterForm({ onSwitch }) {
  const { registerWithEmail, loginWithGoogle, authError, setAuthError } = useAuth();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [loading, setLoading]   = useState("");
  const [errors, setErrors]     = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim())          e.name     = "Vui lòng nhập tên hiển thị.";
    if (!email.trim())         e.email    = "Vui lòng nhập email.";
    if (password.length < 6)   e.password = "Mật khẩu phải có ít nhất 6 ký tự.";
    if (password !== confirm)  e.confirm  = "Mật khẩu xác nhận không khớp.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading("email");
    await registerWithEmail(email, password, name.trim());
    setLoading("");
  };

  const handleGoogle = async () => {
    setLoading("google");
    await loginWithGoogle();
    setLoading("");
  };

  return (
    <form onSubmit={handleRegister} className="flex flex-col gap-4 w-full animate-in fade-in slide-in-from-right-4 duration-300">
      <h2 className="text-2xl font-black text-gray-800">Tạo tài khoản</h2>
      <p className="text-gray-400 font-medium -mt-2 text-sm">Bắt đầu hành trình chinh phục ngôn ngữ cùng LinguHub.</p>

      <button
        type="button"
        onClick={handleGoogle}
        disabled={!!loading}
        className="flex items-center justify-center gap-3 bg-white border-2 border-gray-200 rounded-xl py-3 font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[.98]"
      >
        <GoogleIcon />
        {loading === "google" ? "Đang kết nối..." : "Đăng ký với Google"}
      </button>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">hoặc</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <AuthInput icon={User} placeholder="Tên hiển thị của bạn" value={name} onChange={e => { setName(e.target.value); setAuthError(""); }} error={errors.name} />
      <AuthInput icon={Mail} type="email" placeholder="Địa chỉ email" value={email} onChange={e => { setEmail(e.target.value); setAuthError(""); }} error={errors.email} />
      <AuthInput icon={Lock} type="password" placeholder="Mật khẩu (ít nhất 6 ký tự)" value={password} onChange={e => { setPassword(e.target.value); setAuthError(""); }} error={errors.password} />
      <AuthInput icon={Lock} type="password" placeholder="Xác nhận mật khẩu" value={confirm} onChange={e => { setConfirm(e.target.value); setAuthError(""); }} error={errors.confirm} />

      {authError && (
        <div className="flex items-center gap-2 bg-red-50 border-2 border-red-100 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="text-red-600 text-sm font-semibold">{authError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!!loading}
        className="btn-primary py-4 text-lg flex items-center justify-center gap-2 mt-1"
      >
        {loading === "email" ? "Đang tạo tài khoản..." : <><UserPlus className="w-5 h-5" /> Tạo tài khoản</>}
      </button>

      <p className="text-center text-sm text-gray-500 font-medium">
        Đã có tài khoản?{" "}
        <button type="button" onClick={onSwitch} className="text-[var(--color-duo-blue)] font-black hover:underline">
          Đăng nhập
        </button>
      </p>
    </form>
  );
}

// ─── Forgot Password Form ─────────────────────────────────────────────────────
function ForgotForm({ onBack }) {
  const { resetPassword, authError, setAuthError } = useAuth();
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [message, setMessage] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);
    if (result.success) {
      setSent(true);
      setMessage(result.message);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-6 text-center animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-[var(--color-duo-green)]" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-800 mb-2">Email đã được gửi!</h2>
          <p className="text-gray-500 font-medium text-sm">{message}</p>
        </div>
        <button onClick={onBack} className="btn-outline px-8 py-3">Quay lại đăng nhập</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleReset} className="flex flex-col gap-4 w-full animate-in fade-in duration-300">
      <button type="button" onClick={onBack} className="text-sm font-bold text-gray-400 flex items-center gap-1 hover:text-gray-600 -mb-1">
        ← Quay lại
      </button>
      <h2 className="text-2xl font-black text-gray-800">Quên mật khẩu</h2>
      <p className="text-gray-400 font-medium -mt-2 text-sm">Nhập email để nhận liên kết đặt lại mật khẩu.</p>

      <AuthInput icon={Mail} type="email" placeholder="Địa chỉ email của bạn" value={email} onChange={e => { setEmail(e.target.value); setAuthError(""); }} />

      {authError && (
        <div className="flex items-center gap-2 bg-red-50 border-2 border-red-100 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="text-red-600 text-sm font-semibold">{authError}</span>
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary py-4 text-lg flex items-center justify-center gap-2">
        {loading ? "Đang gửi..." : <><KeyRound className="w-5 h-5" /> Gửi email đặt lại</>}
      </button>
    </form>
  );
}

// ─── Main AuthPage ────────────────────────────────────────────────────────────
export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"

  return (
    <div className="min-h-screen flex">

      {/* ── Left Branding Panel ─────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-gradient-to-br from-[var(--color-duo-green)] via-[#3eb800] to-[var(--color-duo-blue)] p-12 relative overflow-hidden">

        {/* Decorative circles */}
        <div className="absolute top-[-80px] left-[-80px] w-80 h-80 bg-white/10 rounded-full" />
        <div className="absolute bottom-[-60px] right-[-60px] w-60 h-60 bg-white/10 rounded-full" />
        <div className="absolute top-[35%] right-[-40px] w-40 h-40 bg-white/10 rounded-full" />

        {/* Logo */}
        <div className="flex items-center gap-3 z-10">
          <div className="bg-white/20 p-3 rounded-2xl">
            <Globe2 className="w-8 h-8 text-white" />
          </div>
          <span className="text-white font-black text-2xl tracking-tight leading-tight">
            LinguHub - Ngôn ngữ là thế giới của bạn
          </span>
        </div>

        {/* Hero Content */}
        <div className="z-10">
          <h1 className="text-4xl font-black text-white leading-tight mb-6">
            Học Tiếng Anh<br />
            <span className="text-yellow-300">dễ như chơi game.</span>
          </h1>
          <div className="flex flex-col gap-4">
            {[
              { emoji: "🎯", text: "Dịch thuật thông minh EN ↔ VI" },
              { emoji: "🃏", text: "Flashcard & Quiz cá nhân hóa" },
              { emoji: "🎤", text: "Luyện phát âm với AI nhận diện giọng" },
              { emoji: "🔥", text: "Streak hàng ngày & hệ thống EXP" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90 font-semibold">
                <span className="text-2xl">{f.emoji}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Quote */}
        <p className="text-white/60 text-sm font-medium z-10">
          &ldquo;The limits of my language are the limits of my world.&rdquo;<br />
          <span className="font-bold text-white/80">— Ludwig Wittgenstein</span>
        </p>
      </div>

      {/* ── Right Form Panel ────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50 relative">

        {/* Mobile Logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <Globe2 className="w-8 h-8 text-[var(--color-duo-green)]" />
          <span className="font-black text-xl text-[var(--color-duo-green)] tracking-tight">
            LinguHub
          </span>
        </div>

        <div className="w-full max-w-md bg-white rounded-3xl border-2 border-[var(--color-duo-gray)] p-8 shadow-sm">
          {mode === "login"    && <LoginForm    onSwitch={() => setMode("register")} onForgot={() => setMode("forgot")} />}
          {mode === "register" && <RegisterForm onSwitch={() => setMode("login")} />}
          {mode === "forgot"   && <ForgotForm   onBack={() => setMode("login")} />}
        </div>

        <p className="text-xs text-gray-400 mt-6 text-center font-medium max-w-sm">
          Bằng cách đăng nhập, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của chúng tôi.
        </p>
      </div>
    </div>
  );
}
