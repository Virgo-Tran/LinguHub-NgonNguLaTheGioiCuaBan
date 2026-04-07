import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Sparkles, MessageSquare, Trash2, Mic, Settings2, Languages } from "lucide-react";
import { fetchAIResponse } from "@/services/ai";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function AIAssistant() {
  const { user, addExp } = useAuth();
  const [messages, setMessages] = useState([
    { id: 1, text: "Chào bạn! Tôi là trợ lý học tập của LinguHub. Tôi có thể giúp bạn giải đáp thắc mắc về Tiếng Anh và Tiếng Trung. Bạn muốn học gì hôm nay?", sender: "ai", time: new Date() }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState("chat"); // chat or roleplay
  const [scenario, setScenario] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text = input) => {
    const messageText = text.trim();
    if (!messageText || isLoading) return;

    const userMessage = { id: Date.now(), text: messageText, sender: "user", time: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    let systemInstruction = "";
    if (mode === "roleplay" && scenario) {
        systemInstruction = `Bạn đang trong kịch bản nhập vai: "${scenario.title}". Hãy đóng vai nhân vật đối diện và nói chuyện bằng ${scenario.lang === 'en' ? 'Tiếng Anh' : 'Tiếng Trung'}. Trả lời ngắn gọn, tự nhiên. Nếu người dùng nói sai, hãy sửa lỗi nhẹ nhàng ở cuối phản hồi bằng Tiếng Việt.`;
    }

    try {
      const response = await fetchAIResponse(messageText, systemInstruction);
      const aiMessage = { id: Date.now() + 1, text: response, sender: "ai", time: new Date() };
      setMessages(prev => [...prev, aiMessage]);
      addExp(5); // Increased EXP for interaction
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now() + 1, text: "Hệ thống đang bận, vui lòng thử lại sau giây lát!", sender: "ai", time: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRoleplay = (scen) => {
    setScenario(scen);
    setMode("roleplay");
    setMessages([
        { id: Date.now(), text: `--- Bắt đầu nhập vai: ${scen.title} ---`, sender: "system", time: new Date() },
        { id: Date.now() + 1, text: scen.intro, sender: "ai", time: new Date() }
    ]);
  };

  const resetChat = () => {
    setMode("chat");
    setScenario(null);
    setMessages([
      { id: 1, text: "Chào bạn! Tôi là trợ lý học tập của LinguHub. Tôi có thể giúp bạn giải đáp thắc mắc về Tiếng Anh và Tiếng Trung. Bạn muốn học gì hôm nay?", sender: "ai", time: new Date() }
    ]);
  };

  const roleplayScenarios = [
    { id: 1, title: "Tại sân bay (Airport)", lang: "en", intro: "Hello! May I see your passport and ticket, please?", icon: "✈️" },
    { id: 2, title: "Gọi món (Ordering Coffee)", lang: "en", intro: "Hi there! What can I get for you today?", icon: "☕" },
    { id: 3, title: "Làm quen bạn mới (Meet Friends)", lang: "zh", intro: "你好！很高兴认识你。你叫什么名字？", icon: "🤝" },
    { id: 4, title: "Mua sắm (Shopping)", lang: "zh", intro: "你好，请 hỏi 你需要买什么服装吗？", icon: "🛍️" },
  ];

  const quickActions = [
    { label: "Giải thích ngữ pháp", prompt: "Giải thích các thì cơ bản trong Tiếng Anh" },
    { label: "Phân biệt từ vựng", prompt: "Phân biệt 'Say', 'Tell', 'Speak' và 'Talk'" },
    { label: "Sửa lỗi câu", prompt: "Tôi có câu này 'She don't like apple', hãy sửa lỗi giúp tôi" }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] max-w-4xl mx-auto w-full glass rounded-[2rem] border-2 border-white/30 overflow-hidden shadow-2xl relative z-10">
      {/* Header */}
      <div className="p-4 border-b-2 border-white/20 bg-white/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-[var(--color-duo-blue)] to-[var(--color-duo-blue-light)] rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3">
            <Bot className="text-white w-7 h-7" />
          </div>
          <div>
            <h3 className="font-black text-[var(--color-duo-blue)] text-lg">LinguHub AI</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Premium Assistant</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setMode(mode === "chat" ? "roleplay" : "chat")}
            className={`p-2 rounded-xl transition-all ${mode === "roleplay" ? "bg-[var(--color-duo-orange)] text-white" : "text-gray-400 hover:bg-white"}`}
            title="Chế độ nhập vai"
          >
            <Settings2 className="w-6 h-6" />
          </button>
          <button 
            onClick={resetChat}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded-xl transition-all"
            title="Xóa lịch sử chat"
          >
            <Trash2 className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Roleplay Selection Overlay */}
      <AnimatePresence>
        {mode === "roleplay" && !scenario && (
            <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                className="absolute inset-x-0 bottom-24 top-20 z-50 bg-white/95 backdrop-blur-xl p-8 flex flex-col items-center justify-center text-center"
            >
                <div className="bg-orange-100 p-4 rounded-3xl mb-6">
                    <Sparkles className="w-12 h-12 text-orange-500" />
                </div>
                <h4 className="text-2xl font-black mb-2 text-gray-800">Chọn kịch bản nhập vai</h4>
                <p className="text-gray-500 font-medium mb-8 max-w-sm">Tập luyện giao tiếp trong các tình huống thực tế cùng LinguHub AI.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    {roleplayScenarios.map(scen => (
                        <button 
                            key={scen.id} 
                            onClick={() => startRoleplay(scen)}
                            className="p-4 bg-white border-2 border-gray-100 rounded-2xl flex items-center gap-4 hover:border-orange-400 hover:bg-orange-50 transition-all text-left group"
                        >
                            <span className="text-3xl">{scen.icon}</span>
                            <div>
                                <div className="font-black text-gray-700">{scen.title}</div>
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">{scen.lang === 'en' ? 'English' : '中文'}</div>
                            </div>
                        </button>
                    ))}
                </div>
                <button onClick={() => setMode("chat")} className="mt-8 text-sm font-black text-gray-400 uppercase tracking-widest hover:text-gray-600">Hủy bỏ</button>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-white/20"
      >
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-in zoom-in-95 duration-300`}>
            {msg.sender === "system" ? (
                <div className="w-full text-center my-4 py-2 bg-gray-100/50 rounded-xl text-xs font-black text-gray-400 uppercase tracking-widest border border-dashed border-gray-200">
                    {msg.text}
                </div>
            ) : (
                <div className={`flex gap-4 max-w-[85%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                    msg.sender === "user" ? "bg-white border-2 border-gray-100" : "bg-gradient-to-br from-blue-500 to-blue-600"
                }`}>
                    {msg.sender === "user" ? <User className="w-6 h-6 text-gray-400" /> : <Bot className="w-6 h-6 text-white" />}
                </div>
                <div className={`p-4 rounded-3xl border font-medium text-lg leading-relaxed shadow-lg ${
                    msg.sender === "user" 
                    ? "bg-white border-white/50 rounded-tr-none text-gray-700" 
                    : "bg-blue-50/90 border-blue-100/50 rounded-tl-none text-blue-900"
                }`}>
                    {msg.text.split("\n").map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-2" : ""}>{line}</p>
                    ))}
                    <div className="flex items-center justify-between mt-3 opacity-40">
                        <span className="text-[10px] font-bold uppercase">
                        {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {msg.sender === "ai" && <Mic className="w-3 h-3 cursor-pointer hover:scale-125 transition-transform" onClick={() => {
                            const utt = new SpeechSynthesisUtterance(msg.text);
                            utt.lang = scenario?.lang === 'zh' ? 'zh-CN' : 'en-US';
                            window.speechSynthesis.speak(utt);
                        }} />}
                    </div>
                </div>
                </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
             <div className="flex gap-4 max-w-[85%]">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
                </div>
                <div className="p-4 rounded-3xl bg-blue-50/50 border border-blue-100 rounded-tl-none">
                    <span className="text-blue-300 font-bold italic">Hệ thống đang soạn tin...</span>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t-2 border-white/20 bg-white/60 backdrop-blur-xl">
        {/* Quick Actions */}
        {mode === "chat" && messages.length < 5 && !isLoading && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-2 items-center">
            <Sparkles className="w-5 h-5 text-orange-400 flex-shrink-0" />
            {quickActions.map((action, idx) => (
                <button
                key={idx}
                onClick={() => handleSend(action.prompt)}
                className="whitespace-nowrap px-4 py-2 bg-white border-2 border-gray-100 rounded-xl text-xs font-black text-gray-500 hover:border-[var(--color-duo-blue)] hover:text-[var(--color-duo-blue)] transition-all active:scale-95 shadow-sm uppercase tracking-wider"
                >
                {action.label}
                </button>
            ))}
            </div>
        )}

        <div className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={mode === "roleplay" ? "Hãy trả lời nhân vật..." : "Hỏi bất cứ điều gì về ngôn ngữ..."}
            className="flex-1 p-4 bg-white/50 border-2 border-white rounded-[1.25rem] outline-none focus:border-[var(--color-duo-blue)] focus:bg-white transition-all font-bold text-lg shadow-inner"
            disabled={isLoading}
          />
          <button 
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl flex items-center justify-center border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl group"
          >
            <Send className="w-7 h-7 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
        <p className="text-[10px] text-center mt-3 font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-2">
            <Sparkles className="w-3 h-3 text-orange-300" /> Tương tác để tích lũy +5 EXP <Sparkles className="w-3 h-3 text-orange-300" />
        </p>
      </div>
    </div>
  );
}
