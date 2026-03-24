import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Start = () => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(true); // Default to dark for a "Pro" feel
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect for Navbar
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const theme = {
    bg: darkMode ? "bg-[#020617]" : "bg-[#f8fafc]",
    text: darkMode ? "text-slate-100" : "text-slate-900",
    card: darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200",
    accent: "text-emerald-400",
    btnPrimary: "bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20",
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans ${theme.bg} ${theme.text}`}>
      
      {/* --- Advanced Navigation --- */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-300 px-6 md:px-12 py-4 ${
        scrolled ? "backdrop-blur-md border-b " + (darkMode ? "bg-slate-950/80 border-slate-800" : "bg-white/80 border-slate-200") : "bg-transparent"
      }`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg rotate-12 flex items-center justify-center">
              <span className="text-white font-black -rotate-12">C</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Chat<span className={theme.accent}>Buddy</span></h1>
          </div>

         

          <div className="flex items-center gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-slate-800/50 transition-all">
              {darkMode ? "☀️" : "🌙"}
            </button>
            <button onClick={() => navigate("/login")} className="hidden sm:block font-medium hover:opacity-70">Log in</button>
            <button 
              onClick={() => navigate("/register")}
              className={`px-5 py-2.5 rounded-full font-bold transition-all transform hover:scale-105 ${theme.btnPrimary}`}
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-emerald-500/10 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">New: AI Chat Summaries</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
            Messaging built for <br />
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              the next generation.
            </span>
          </h1>

          <p className="text-lg md:text-xl opacity-70 max-w-2xl mb-10">
            Experience end-to-end encrypted communication with ultra-low latency. 
            No ads, no tracking, just pure connection.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button className={`${theme.btnPrimary} px-8 py-4 rounded-2xl font-bold text-lg flex items-center gap-2`}>
              Download ChatBuddy <span className="text-xl">→</span>
            </button>
            <button className={`px-8 py-4 rounded-2xl font-bold text-lg border transition-all ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"}`}>
              Watch Demo
            </button>
          </div>

          {/* Floating UI Mockup */}
          <div className="mt-16 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <img 
              src="https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&q=80&w=1000" 
              alt="Dashboard Preview" 
              className="relative rounded-[2rem] border border-slate-800 shadow-2xl w-full max-w-4xl mx-auto"
            />
          </div>
        </div>
      </section>

      {/* --- Bento Box Features --- */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold mb-16 text-center">Engineered for Privacy.</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className={`p-8 rounded-3xl border ${theme.card} md:col-span-2 hover:translate-y-[-4px] transition-all`}>
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 mb-6 text-2xl">🛡️</div>
            <h3 className="text-2xl font-bold mb-3">Quantum-Resistant Encryption</h3>
            <p className="opacity-60 leading-relaxed text-lg">
              We use 256-bit AES encryption with forward secrecy, ensuring that your 
              conversations remain yours—forever. Even we can't read them.
            </p>
          </div>

          {/* Card 2 */}
          <div className={`p-8 rounded-3xl border ${theme.card} hover:translate-y-[-4px] transition-all`}>
            <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400 mb-6 text-2xl">⚡</div>
            <h3 className="text-2xl font-bold mb-3">Sync Everywhere</h3>
            <p className="opacity-60 leading-relaxed">
              Native apps for iOS, Android, macOS, and Linux. Seamlessly hand off chats.
            </p>
          </div>

          {/* Card 3 */}
          <div className={`p-8 rounded-3xl border ${theme.card} hover:translate-y-[-4px] transition-all`}>
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 mb-6 text-2xl">🤖</div>
            <h3 className="text-2xl font-bold mb-3">Buddy AI</h3>
            <p className="opacity-60 leading-relaxed">
              Integrated AI assistants to help you schedule, translate, and summarize.
            </p>
          </div>

          {/* Card 4 */}
          <div className={`p-8 rounded-3xl border ${theme.card} md:col-span-2 hover:translate-y-[-4px] transition-all flex flex-col md:flex-row items-center gap-8`}>
             <div className="flex-1">
                <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-400 mb-6 text-2xl">👥</div>
                <h3 className="text-2xl font-bold mb-3">Communities 2.0</h3>
                <p className="opacity-60 leading-relaxed text-lg">
                  Host groups with up to 100,000 members. Advanced moderation tools and built-in event management.
                </p>
             </div>
             <div className="flex gap-2">
                <div className="w-12 h-12 rounded-full bg-slate-700 border-2 border-emerald-500"></div>
                <div className="w-12 h-12 rounded-full bg-slate-600 border-2 border-emerald-500"></div>
                <div className="w-12 h-12 rounded-full bg-slate-500 border-2 border-emerald-500"></div>
             </div>
          </div>
        </div>
      </section>
<footer>
        <div className="text-center py-6 border-t border-slate-800/50 opacity-40 text-sm">
          © 2026 ChatBuddy Technologies Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Start;