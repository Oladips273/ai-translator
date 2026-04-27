import React, { useState, useEffect } from 'react';
import { auth, loginWithGoogle, UserProfile, db, upgradeToPro } from './services/firebaseService';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Translator } from './components/Translator';
import { Sparkles, Crown, LogOut, Globe2, Languages, Mic, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Watch profile
        const unsubProfile = onSnapshot(doc(db, 'users', u.uid), async (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          } else {
            // Self-heal profile if missing
            try {
              const { serverTimestamp } = await import('firebase/firestore');
              const { setDoc } = await import('firebase/firestore');
              await setDoc(doc(db, 'users', u.uid), {
                uid: u.uid,
                displayName: u.displayName,
                email: u.email,
                isPro: false,
                createdAt: serverTimestamp()
              });
            } catch (e) {
              console.error("Auto-profile creation failed:", e);
            }
          }
        }, (error) => {
          console.error("Profile onSnapshot error:", error);
        });
        return () => unsubProfile();
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpgrade = async () => {
    try {
      await upgradeToPro();
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FFA500', '#FFFFFF']
      });
      alert("Welcome to VOX PRO!");
    } catch (e) {
      console.error(e);
      alert("Upgrade failed. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-2 border-zinc-800 border-t-white rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-white selection:text-black">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-zinc-900/40 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-800/20 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-zinc-900 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
              <Languages className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">VoxLinguist <span className="text-zinc-500">AI</span></h1>
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">Premium voice translation</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-6">
                <AnimatePresence>
                  {!profile?.isPro && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={handleUpgrade}
                      className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-xs font-bold rounded-full hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      Upgrade to Pro
                    </motion.button>
                  )}
                </AnimatePresence>
                
                <div className="flex items-center gap-3 pl-6 border-l border-zinc-800">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium">{user.displayName}</p>
                    <p className="text-[10px] text-zinc-500 font-mono">{profile?.isPro ? 'VOX PRO' : 'Base User'}</p>
                  </div>
                  <button 
                    onClick={() => auth.signOut()}
                    className="p-2 text-zinc-500 hover:text-white transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-6 py-2.5 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 transition-all text-sm"
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 pt-16 pb-32 px-6">
        {!user ? (
          <div className="max-w-4xl mx-auto">
            <div className="text-center space-y-8 py-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-zinc-800 text-xs font-mono text-zinc-500 mb-4"
              >
                <Sparkles className="w-3 h-3 text-yellow-500" />
                Next Generation Translation Engine
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-6xl md:text-8xl font-bold tracking-tighter"
              >
                Speak any language, <br />
                <span className="text-zinc-600">anywhere.</span>
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-zinc-500 max-w-2xl mx-auto leading-relaxed"
              >
                VoxLinguist AI combines ultra-low latency translations with studio-quality voices to break down global barriers.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="pt-8"
              >
                <button 
                  onClick={handleLogin}
                  className="px-12 py-5 bg-white text-black text-lg font-bold rounded-full hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.1)]"
                >
                  Start Translating Now
                </button>
              </motion.div>
            </div>

            {/* Features Preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20">
              {[
                { title: "Real-time Voice", desc: "Instantly convert spoken words into translated audio with zero lag.", icon: <Mic className="w-6 h-6" /> },
                { title: "Offline History", desc: "Access your previous translations anywhere, even without internet.", icon: <History className="w-6 h-6" /> },
                { title: "Pro Accents", desc: "Unlock 50+ regional accents and high-fidelity vocal qualities.", icon: <Crown className="w-6 h-6 text-yellow-500" /> },
              ].map((f, i) => (
                <div key={i} className="p-8 rounded-3xl bg-zinc-950 border border-zinc-900 group hover:border-zinc-700 transition-all">
                  <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-white group-hover:text-black transition-all">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                  <p className="text-zinc-500 leading-relaxed text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Translator />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-6 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-zinc-600 text-xs font-mono tracking-widest uppercase">© 2026 VoxLinguist AI — Powered by Gemini</p>
          <div className="flex gap-8">
            <a href="#" className="text-zinc-600 hover:text-white text-xs transition-colors">Privacy</a>
            <a href="#" className="text-zinc-600 hover:text-white text-xs transition-colors">Terms</a>
            <a href="#" className="text-zinc-600 hover:text-white text-xs transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
