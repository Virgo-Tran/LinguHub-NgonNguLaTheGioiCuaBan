import { Nunito, Outfit } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700", "800", "900"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "600", "800"],
});

export const metadata = {
  title: "LinguHub - Ngôn ngữ là thế giới của bạn",
  description: "Dịch, Tra từ, Flashcard, Luyện nói - Đa ngôn ngữ (Anh, Trung, Việt).",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "LinguHub",
    statusBarStyle: "default",
  },
  icons: {
    apple: "https://img.icons8.com/clouds/100/000000/google-earth.png",
  },
};

export const viewport = {
  themeColor: "#58cc02",
  width: "device-width",
  initialScale: 1,
};

import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={`${nunito.variable} ${outfit.variable} antialiased`}>
        {/* Background Decorative Blobs */}
        <div className="blob top-0 -left-20 opacity-20"></div>
        <div className="blob bottom-0 -right-20 opacity-20" style={{ animationName: 'float-reverse', animationDelay: '-5s' }}></div>
        
        <AuthProvider>
          {children}
        </AuthProvider>
        {/* Register PWA Service Worker */}
        <Script id="sw-register" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js');
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
