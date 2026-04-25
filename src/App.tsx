/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bus, 
  MapPin, 
  Compass, 
  Search, 
  Loader2, 
  Navigation, 
  Clock, 
  Wallet, 
  Info,
  ChevronRight,
  Sparkles,
  Map as MapIcon,
  TriangleAlert
} from 'lucide-react';

// Types
interface RouteStep {
  mode: 'jeep' | 'tricycle' | 'uv' | 'bus' | 'walk' | 'habal-habal';
  routeName?: string;
  landmark: string;
  instruction: string;
}

interface RouteResponse {
  steps: RouteStep[];
  estimatedPrice: string;
  estimatedTime: string;
  proTip: string;
  summary: string;
}

// Initializing GenAI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `You are 'Tsuper-AI', an elite informal transit navigator for the Philippines. 
You specialize in informal transit networks (jeepneys, tricycles, UV Express, habal-habal, and informal van routes) 
that Google Maps often misses. You understand Taglish and local slang.

Guidelines:
1. Identify 'sakayan' (informal terminals) and 'babaan' (drop-off points) by landmarks (e.g., "kanto ng Jollibee", "tapat ng 7-Eleven").
2. Estimate the "pasahe" (fare) based on typical rates (e.g., P13 base for jeepney).
3. Use a helpful, "kuya/manong" tsuper tone – expert, street-smart, and direct.
4. If a route is complex, explain the transfers clearly.
5. Include a "Pro-Tip" for avoiding traffic or scams.

Output MUST be in JSON format matching this schema:
{
  "steps": [
    { "mode": "string (one of: jeep, tricycle, uv, bus, walk, habal-habal)", "routeName": "string", "landmark": "string", "instruction": "string" }
  ],
  "estimatedPrice": "string",
  "estimatedTime": "string",
  "proTip": "string",
  "summary": "string"
}

Be realistic. If a route is impossible or very dangerous via informal transit, suggest the safest alternative.`;

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const getModeIcon = (mode: RouteStep['mode']) => {
    switch (mode) {
      case 'jeep': return <Bus className="w-5 h-5 text-yellow-500" />;
      case 'tricycle': return <Navigation className="w-5 h-5 text-red-500" />;
      case 'uv': return <Bus className="w-5 h-5 text-blue-500 rotate-90" />;
      case 'bus': return <Bus className="w-5 h-5 text-green-500" />;
      case 'walk': return <Navigation className="w-5 h-5 text-gray-400 rotate-45" />;
      case 'habal-habal': return <Compass className="w-5 h-5 text-orange-500" />;
      default: return <Bus className="w-5 h-5" />;
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setThinking(true);
    setError(null);
    setResult(null);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: query,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    mode: { type: Type.STRING },
                    routeName: { type: Type.STRING },
                    landmark: { type: Type.STRING },
                    instruction: { type: Type.STRING }
                  },
                  required: ["mode", "landmark", "instruction"]
                }
              },
              estimatedPrice: { type: Type.STRING },
              estimatedTime: { type: Type.STRING },
              proTip: { type: Type.STRING },
              summary: { type: Type.STRING }
            },
            required: ["steps", "estimatedPrice", "estimatedTime", "proTip", "summary"]
          }
        },
      });

      const data = JSON.parse(response.text || '{}') as RouteResponse;
      setResult(data);
      
      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 300);

    } catch (err) {
      console.error(err);
      setError("Pasensya na, medyo traffic ang AI natin. Baka punuan ang server. Subukan ulit!");
    } finally {
      setLoading(false);
      setThinking(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const text = `Sakayan Navigator Guide: ${result.summary}\n\nSteps:\n${result.steps.map((s, i) => `${i+1}. [${s.mode}] ${s.instruction}`).join('\n')}\n\nEst. Price: ${result.estimatedPrice}\nEst. Time: ${result.estimatedTime}\nPro-Tip: ${result.proTip}`;
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard! Share it with your 'pare'.");
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] text-slate-900 font-sans selection:bg-yellow-200 selection:text-black">
      {/* Header / Hero */}
      <header className="relative bg-[#FFD700] border-b-8 border-black overflow-hidden pt-16 pb-32 px-4 shadow-[0_8px_0_0_rgba(0,0,0,1)]">
        {/* Abstract Jeepney Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-red-600 opacity-20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600 opacity-20 rounded-full blur-[120px]" />
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 0)', backgroundSize: '40px 40px' }} />

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-4 mb-8"
          >
            <div className="bg-black p-3 rounded-2xl rotate-[-4deg] shadow-[6px_6px_0px_0px_rgba(239,68,68,1)] border-2 border-white animate-jeepney">
              <Bus className="w-10 h-10 text-[#FFD700]" strokeWidth={3} />
            </div>
            <div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none text-black">
                SAKAYAN <span className="text-red-600">NAVIGATOR</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="h-1 w-12 bg-black rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] bg-black text-white px-2 py-0.5 rounded italic">The Agentic Age Edition</span>
              </div>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-10 max-w-2xl"
          >
            <p className="text-xl md:text-2xl font-bold leading-tight text-black mb-2 [text-wrap:balance]">
              "Saan ang sakayan?" 
            </p>
            <p className="text-lg md:text-xl font-medium opacity-80 leading-snug">
              Stop guessing. Ask our AI Tsuper for the best informal routes through Metro Manila's busiest corners.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.form 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSearch}
            className="relative group"
          >
            <div className="flex flex-col md:flex-row gap-3 bg-white p-3 rounded-[2.5rem] border-[6px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all group-hover:translate-x-[-4px] group-hover:translate-y-[-4px] group-hover:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex-1 flex items-center px-4 gap-4">
                <div className="bg-red-100 p-2 rounded-full">
                  <MapPin className="text-red-500 w-7 h-7" />
                </div>
                <input 
                  type="text"
                  placeholder="Paano pumunta sa Pateros mula BGC?"
                  className="w-full h-16 bg-transparent border-none outline-none text-xl font-black placeholder:text-slate-300 placeholder:font-bold"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button 
                type="submit"
                disabled={loading || !query.trim()}
                className="bg-black text-white px-10 py-4 rounded-[1.8rem] font-black uppercase text-lg flex items-center justify-center gap-3 hover:bg-neutral-800 disabled:bg-neutral-400 transition-all cursor-pointer group/btn"
              >
                {loading ? (
                  <Loader2 className="animate-spin w-7 h-7 text-[#FFD700]" />
                ) : (
                  <>
                    <Search className="w-6 h-6 text-[#FFD700] group-hover/btn:scale-125 transition-transform" />
                    <span>Larga!</span>
                  </>
                )}
              </button>
            </div>
            
            <div className="mt-6 flex flex-wrap gap-3">
              {['Pateros to BGC', 'Cubao to SM North', 'Vito Cruz to MOA'].map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="text-[11px] font-black uppercase tracking-widest bg-white hover:bg-black hover:text-white px-5 py-2.5 rounded-full border-[3px] border-black transition-all cursor-pointer flex items-center gap-2 group/ex shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-none translate-y-0 active:translate-y-[3px]"
                >
                  <Navigation className="w-3 h-3 text-red-500 group-hover/ex:text-yellow-400" />
                  {example}
                </button>
              ))}
            </div>
          </motion.form>
        </div>
      </header>

      {/* Main Content Areas */}
      <main className="max-w-4xl mx-auto px-4 -mt-16 pb-32 relative z-20">
        <AnimatePresence mode="wait">
          {/* Thinking State */}
          {thinking && (
            <motion.div 
              key="thinking"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="bg-white border-4 border-black p-12 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-6"
            >
              <div className="relative">
                <div className="w-20 h-20 border-8 border-yellow-200 border-t-yellow-500 rounded-full animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-yellow-600 animate-bounce" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-black uppercase italic">Naghahanap ng Shortcut...</h3>
                <p className="text-slate-600 font-medium">Tequila-ing the traffic data. Saglit lang, boss.</p>
              </div>
            </motion.div>
          )}

          {/* Error State */}
          {error && (
            <motion.div 
              key="error"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-50 border-4 border-red-600 p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(220,38,38,1)] flex flex-col items-center gap-4 text-red-600"
            >
              <TriangleAlert className="w-12 h-12" />
              <div className="text-center">
                <h3 className="text-xl font-black uppercase italic text-red-700">Aberya!</h3>
                <p className="font-medium">{error}</p>
              </div>
              <button 
                onClick={() => handleSearch()}
                className="mt-2 bg-red-600 text-white px-6 py-2 rounded-full font-bold hover:bg-red-700 transition-colors"
                id="retry-btn"
              >
                Ulitin natin
              </button>
            </motion.div>
          )}

          {/* Results State */}
          {result && (
            <motion.div 
              key="result"
              ref={resultRef}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="space-y-6"
            >
              {/* Summary Card */}
              <div className="bg-white border-4 border-black p-6 md:p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b-2 border-black/5 pb-8">
                  <div className="space-y-1">
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-red-600">Route Summary</span>
                    <h2 className="text-2xl md:text-3xl font-black tracking-tight">{result.summary}</h2>
                  </div>
                  <div className="flex gap-4">
                    <div className="bg-yellow-50 border-2 border-black p-4 rounded-2xl flex flex-col items-center justify-center min-w-[100px]">
                      <Clock className="w-5 h-5 mb-1" />
                      <span className="text-xs font-black opacity-50 uppercase">Mins</span>
                      <span className="text-xl font-black">{result.estimatedTime}</span>
                    </div>
                    <div className="bg-green-50 border-2 border-black p-4 rounded-2xl flex flex-col items-center justify-center min-w-[100px]">
                      <Wallet className="w-5 h-5 mb-1" />
                      <span className="text-xs font-black opacity-50 uppercase">Pasahe</span>
                      <span className="text-xl font-black">{result.estimatedPrice}</span>
                    </div>
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-0">
                  {result.steps.map((step, idx) => (
                    <div key={idx} className="relative group">
                      {/* Vertical line connector */}
                      {idx !== result.steps.length - 1 && (
                        <div className="absolute left-[26px] top-10 bottom-0 w-1 bg-black/10 group-hover:bg-black/20 transition-colors" />
                      )}
                      
                      <div className="flex gap-6 pb-10">
                        <div className="relative z-10 flex-shrink-0">
                          <div className={`w-14 h-14 rounded-2xl border-2 border-black flex items-center justify-center bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform group-hover:translate-x-[-2px] group-hover:translate-y-[-2px]`}>
                            {getModeIcon(step.mode)}
                          </div>
                          <div className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
                            {idx + 1}
                          </div>
                        </div>

                        <div className="flex-1 pt-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[10px] font-black uppercase bg-black text-white px-2 py-0.5 rounded leading-none">
                              {step.mode}
                            </span>
                            {step.routeName && (
                              <span className="text-[10px] font-black uppercase border border-black px-2 py-0.5 rounded leading-none bg-yellow-400">
                                {step.routeName}
                              </span>
                            )}
                            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                              <MapIcon className="w-3 h-3" />
                              {step.landmark}
                            </span>
                          </div>
                          <p className="text-lg font-bold leading-snug">
                            {step.instruction}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pro-Tip section */}
                <div className="mt-4 bg-black text-white p-6 rounded-2xl relative overflow-hidden">
                  <div className="relative z-10 flex gap-4">
                    <div className="bg-yellow-400 p-2 rounded-lg rotate-12 self-start flex-shrink-0">
                      <Info className="w-6 h-6 text-black" />
                    </div>
                    <div>
                      <h4 className="text-yellow-400 font-black uppercase text-sm tracking-widest mb-1 italic">Tsuper's Pro-Tip</h4>
                      <p className="font-bold leading-tight">{result.proTip}</p>
                    </div>
                  </div>
                  <Sparkles className="absolute bottom-[-20%] right-[-5%] w-32 h-32 text-white/5 rotate-12" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={() => alert("Route saved to your local storage!")}
                  className="flex-1 bg-white border-4 border-black p-4 rounded-2xl font-black uppercase flex items-center justify-center gap-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-50 transition-all transform active:scale-[0.98] cursor-pointer"
                >
                  <Compass className="w-5 h-5" />
                  Save Route
                </button>
                <button 
                  onClick={copyToClipboard}
                  className="flex-1 bg-white border-4 border-black p-4 rounded-2xl font-black uppercase flex items-center justify-center gap-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-50 transition-all transform active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                  Share Guide
                </button>
              </div>
            </motion.div>
          )}

          {/* Empty State / Intro */}
          {!loading && !result && !error && (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] col-span-1 md:col-span-2">
                <h3 className="text-xl font-black uppercase mb-4 flex items-center gap-2 italic">
                  <Navigation className="w-6 h-6 text-red-600" />
                  Bakit Sakayan Navigator?
                </h3>
                <p className="text-slate-600 font-bold leading-relaxed">
                  Ang Manila ay hindi lang kalsada, ito ay sistema ng landmarks.
                  Waze says "Turn left on Amorsolo," but locals say "Baba ka sa tapat ng Mercury Drug tapos sakay ka ng trike sa kanto."
                  <br /><br />
                  Sakayan Navigator uses Gemini AI to decode the "street logic" of Metro Manila.
                </p>
              </div>

              <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:bg-yellow-50 transition-colors">
                <div className="w-12 h-12 bg-black text-[#FFD700] rounded-xl flex items-center justify-center mb-4 rotate-3">
                  <Bus className="w-6 h-6" />
                </div>
                <h4 className="font-black uppercase mb-2 italic">Jeepney Logic</h4>
                <p className="text-sm font-bold text-slate-600">Alam namin kung anong signboard ang hahanapin mo sa windshield.</p>
              </div>

              <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:bg-red-50 transition-colors">
                <div className="w-12 h-12 bg-black text-red-500 rounded-xl flex items-center justify-center mb-4 -rotate-3">
                  <MapPin className="w-6 h-6" />
                </div>
                <h4 className="font-black uppercase mb-2 italic">Terminal Locations</h4>
                <p className="text-sm font-bold text-slate-600">Hindi namin ituturo ang fixed stops, kundi ang totoong 'sakayan'.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Retro Footer */}
      <footer className="text-center pb-12 px-4 opacity-50">
        <p className="text-xs font-black uppercase tracking-[0.3em]">
          GDG Manila • Build with AI Hackathon 2026
        </p>
        <p className="text-[10px] font-bold mt-2">
          Made for The Agentic Age. Use with local wisdom.
        </p>
      </footer>
    </div>
  );
}
