import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Sprout } from 'lucide-react';

const copy = {
  en: {
    eyebrow: 'TAMIL NADU • INDIA',
    headline: <>A fairer market,<br /><span className="text-emerald-300">rooted in the land.</span></>,
    subhead: 'A trusted place for farmers and buyers to trade direct.',
    steps: [
      'Bringing local farms and buyers together',
      'Showcasing native breeds and regional harvests',
      'Preparing a transparent, live auction experience',
      'Your next great harvest starts here',
    ],
    loading: 'PREPARING YOUR MARKETPLACE',
    skip: 'Skip introduction',
  },
  ta: {
    eyebrow: 'தமிழ்நாடு • இந்தியா',
    headline: <>நிலத்தோடு இணைந்த<br /><span className="text-emerald-300">நியாயமான சந்தை.</span></>,
    subhead: 'விவசாயிகளும் வாங்குபவர்களும் நேரடியாக வர்த்தகம் செய்யும் நம்பகமான இடம்.',
    steps: [
      'உள்ளூர் விவசாயிகளையும் வாங்குபவர்களையும் இணைக்கிறோம்',
      'நாட்டு இனங்களையும் பிராந்திய விளைபொருட்களையும் அறிமுகப்படுத்துகிறோம்',
      'வெளிப்படையான நேரடி ஏலத்தைத் தயார் செய்கிறோம்',
      'உங்கள் அடுத்த சிறந்த விளைச்சல் இங்கே தொடங்குகிறது',
    ],
    loading: 'உங்கள் சந்தையைத் தயார் செய்கிறோம்',
    skip: 'அறிமுகத்தைத் தவிர்க்கவும்',
  },
};

export default function CinematicLoader({ onFinish, duration = 2800 }) {
  const [progress, setProgress] = useState(0);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('farmbid-language') === 'ta' ? 'ta' : 'en'; }
    catch { return 'en'; }
  });
  const text = copy[language];

  useEffect(() => {
    const startedAt = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const percent = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(percent);
      setCurrentMessageIndex(Math.min(3, Math.floor((elapsed / duration) * 4)));
      if (percent >= 100) {
        clearInterval(interval);
        setIsFadingOut(true);
        setTimeout(() => onFinish?.(), 500);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [duration, onFinish]);

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    try { localStorage.setItem('farmbid-language', nextLanguage); } catch { /* Storage may be disabled. */ }
  };

  const finishEarly = () => {
    setIsFadingOut(true);
    setTimeout(() => onFinish?.(), 180);
  };

  return (
    <div className={`fixed inset-0 z-[100] overflow-hidden bg-[#081b13] text-white transition-opacity duration-700 ${isFadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,_rgba(42,105,66,0.42),_transparent_58%)]" />
      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.22)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="absolute -bottom-44 left-1/2 h-80 w-[min(1000px,120vw)] -translate-x-1/2 rounded-[50%] border border-emerald-100/10" />

      <div className="absolute right-6 top-6 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-black/20 p-1 backdrop-blur-md sm:right-10 sm:top-8" aria-label="Choose language">
        {[['en', 'English'], ['ta', 'தமிழ்']].map(([code, label]) => (
          <button key={code} type="button" onClick={() => changeLanguage(code)} aria-pressed={language === code}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${language === code ? 'bg-white text-emerald-950 shadow' : 'text-white/70 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      <main className="relative z-10 mx-auto flex min-h-full max-w-5xl flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-[1.65rem] border border-white/70 bg-white p-2 shadow-[0_20px_80px_rgba(0,0,0,.35)] sm:h-24 sm:w-24">
          <img src="/farmbid-logo.png" alt="FarmBid" className="h-full w-full object-contain" />
        </div>
        <p className="mb-4 text-[10px] font-bold tracking-[0.34em] text-emerald-200/80 sm:text-xs">{text.eyebrow}</p>
        <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl">{text.headline}</h1>
        <p className="mt-5 max-w-xl text-sm leading-6 text-emerald-50/70 sm:text-base">{text.subhead}</p>

        <div className="mt-12 flex min-h-6 items-center gap-2.5 text-xs text-white/70 sm:text-sm" aria-live="polite">
          <Sprout className="h-4 w-4 shrink-0 text-emerald-300" />
          <span key={`${language}-${currentMessageIndex}`} className="animate-in fade-in duration-500">{text.steps[currentMessageIndex]}</span>
        </div>
        <div className="mt-5 w-full max-w-sm">
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-200 transition-[width] duration-100" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-[9px] font-semibold tracking-[0.2em] text-white/40">
            <span>{text.loading}</span><span>{String(progress).padStart(2, '0')}%</span>
          </div>
        </div>
        <button type="button" onClick={finishEarly} className="mt-8 inline-flex items-center gap-1.5 text-xs text-white/55 transition hover:text-white">
          {text.skip}<ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </main>
      <div className="absolute bottom-6 left-0 right-0 text-center text-[9px] tracking-[0.28em] text-white/25">FARMBID</div>
    </div>
  );
}
