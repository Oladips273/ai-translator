import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Globe, History, Sparkles, Send, Trash2, StopCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translateText, generateSpeech } from '../services/geminiService';
import { LanguageSelector } from './LanguageSelector';
import { VoiceSelector } from './VoiceSelector';
import { AudioPlayer } from './AudioPlayer';
import { saveTranslation, TranslationRecord, db, auth } from '../services/firebaseService';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { cn } from '../lib/utils';

export function Translator() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Spanish');
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [history, setHistory] = useState<TranslationRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!auth.currentUser) return;
    
    const path = `users/${auth.currentUser.uid}/history`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as TranslationRecord));
      setHistory(data);
    }, (error) => {
      console.error("History sync failed:", error);
    });

    return () => unsub();
  }, [auth.currentUser]);

  async function handleTranslate() {
    if (!sourceText.trim()) return;
    setIsTranslating(true);
    try {
      const result = await translateText(sourceText, sourceLang, targetLang);
      setTranslatedText(result);
      
      // Auto generate speech if needed or just show the button
      setAudioUrl(null);

      // Save to Firebase
      await saveTranslation({
        sourceText,
        translatedText: result,
        sourceLang,
        targetLang,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsTranslating(false);
    }
  }

  async function handleGenerateVoice() {
    if (!translatedText || isGeneratingVoice) return;
    setIsGeneratingVoice(true);
    try {
      const url = await generateSpeech(translatedText, selectedVoice);
      setAudioUrl(url);
    } catch (error) {
      console.error(`Voice generation failed: ${error}`);
    } finally {
      setIsGeneratingVoice(false);
    }
  }

  function toggleSpeechRecognition() {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = sourceLang === 'Auto Detect' ? 'en-US' : sourceLang; // Map mapping would be better

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setSourceText(finalTranscript || interimTranscript);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  }

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      {/* Settings Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
        <div className="flex gap-4">
          <LanguageSelector 
            label="From" 
            value={sourceLang} 
            onChange={setSourceLang} 
            className="flex-1"
          />
          <div className="flex items-end pb-2">
            <Globe className="w-4 h-4 text-zinc-600" />
          </div>
          <LanguageSelector 
            label="To" 
            value={targetLang} 
            onChange={setTargetLang} 
            className="flex-1"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-wider font-mono text-zinc-500">Accent / Voice Quality</label>
          <VoiceSelector value={selectedVoice} onChange={setSelectedVoice} />
        </div>
      </div>

      {/* Main Interface */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-800 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
        {/* Source Section */}
        <div className="bg-black p-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-500">Source Text</span>
            <button 
              onClick={() => setSourceText('')}
              className="p-1 hover:bg-zinc-900 rounded transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-zinc-700" />
            </button>
          </div>
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Type or use voice..."
            className="w-full bg-transparent border-none text-white text-lg resize-none h-48 focus:ring-0 placeholder:text-zinc-700 font-medium"
          />
          <div className="flex justify-between items-center pt-4">
            <button
              onClick={toggleSpeechRecognition}
              className={cn(
                "p-4 rounded-full transition-all duration-300",
                isRecording 
                  ? "bg-red-500 text-white animate-pulse" 
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              )}
            >
              {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            <button
              onClick={handleTranslate}
              disabled={isTranslating || !sourceText.trim()}
              className="flex items-center gap-2 px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 disabled:opacity-50 transition-colors"
            >
              {isTranslating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Translate
            </button>
          </div>
        </div>

        {/* Target Section */}
        <div className="bg-zinc-950 p-6 space-y-4 flex flex-col">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-400">Translation</span>
            {translatedText && !audioUrl && (
              <button 
                onClick={handleGenerateVoice}
                disabled={isGeneratingVoice}
                className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-white bg-zinc-800 px-3 py-1 rounded-full border border-zinc-700 hover:bg-zinc-700 disabled:opacity-50 transition-all"
              >
                {isGeneratingVoice ? (
                  <>
                    <Sparkles className="w-3 h-3 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3" />
                    Generate Voice
                  </>
                )}
              </button>
            )}
          </div>
          <div className="flex-1 w-full text-white text-lg overflow-y-auto leading-relaxed min-h-[12rem]">
            {isTranslating ? (
              <div className="space-y-2">
                <div className="h-4 bg-zinc-900 rounded-full w-3/4 animate-pulse"></div>
                <div className="h-4 bg-zinc-900 rounded-full w-1/2 animate-pulse"></div>
              </div>
            ) : (
              translatedText || <span className="text-zinc-800 italic">Translated content will appear here...</span>
            )}
          </div>

          {audioUrl && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AudioPlayer url={audioUrl} />
            </motion.div>
          )}
        </div>
      </div>

      {/* History Toggle */}
      <div className="flex justify-center">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-mono text-zinc-600 hover:text-white transition-all"
        >
          <History className="w-3.5 h-3.5" />
          {showHistory ? 'Hide History' : 'View History'}
        </button>
      </div>

      {/* History List */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl divide-y divide-zinc-800">
              {history.length === 0 ? (
                <div className="p-8 text-center text-zinc-700 text-sm italic font-mono uppercase tracking-widest">No recent translations</div>
              ) : (
                history.map((record) => (
                  <div key={record.id} className="p-4 hover:bg-zinc-900/50 group transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex gap-2 items-center">
                        <span className="text-[9px] font-mono bg-zinc-800 text-zinc-500 px-1.5 rounded">{record.sourceLang}</span>
                        <div className="w-4 h-px bg-zinc-800" />
                        <span className="text-[9px] font-mono bg-white/10 text-white px-1.5 rounded">{record.targetLang}</span>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-700">{new Date(record.createdAt.toDate()).toLocaleDateString()}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <p className="text-sm text-zinc-500 truncate">{record.sourceText}</p>
                      <p className="text-sm text-white truncate">{record.translatedText}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
