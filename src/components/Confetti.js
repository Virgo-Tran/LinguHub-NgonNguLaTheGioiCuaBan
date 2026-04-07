"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Confetti() {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    const colors = ["#58cc02", "#1cb0f6", "#ff9600", "#ff4b4b", "#ce82ff"];
    const newPieces = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -20,
      size: Math.random() * 10 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 2,
      duration: Math.random() * 3 + 2,
      rotation: Math.random() * 360
    }));
    setPieces(newPieces);
    
    const timer = setTimeout(() => setPieces([]), 6000);
    return () => clearTimeout(timer);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: `${p.x}vw`, y: "-10vh", rotate: 0 }}
          animate={{ 
            y: "110vh", 
            rotate: p.rotation + 720,
            x: `${p.x + (Math.random() * 20 - 10)}vw` 
          }}
          transition={{ 
            duration: p.duration, 
            delay: p.delay, 
            ease: "linear" 
          }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            position: "absolute"
          }}
        />
      ))}
    </div>
  );
}
