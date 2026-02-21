import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { gsap } from 'gsap';
import { 
  Shield, Zap, Users, Sliders, Power, RotateCcw, 
  Activity, Database, Server, Radio, Cpu, Bell
} from 'lucide-react';

const ESP32_IP = "http://192.168.0.109";

function App() {
  const [status, setStatus] = useState({ mode: "DISARMED", alarm: false });
  const [sliderVal, setSliderVal] = useState(1500);
  const [history, setHistory] = useState([]);
  const [contacts, setContacts] = useState([
    { name: "Adith", number: "+917907189294" },
    { name: "Support", number: "+910000000000" },
    { name: "Backup", number: "+911111111111" }
  ]);

  const mainUI = useRef(null);
  const introLogo = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(introLogo.current, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "expo.out" })
      .to(introLogo.current, { opacity: 0, scale: 1.2, duration: 0.8, ease: "power2.inOut", delay: 1 })
      .fromTo(mainUI.current, { opacity: 0, scale: 0.9, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.5, ease: "expo.out" }, "-=0.4");
  }, []);

  // Sync Hardware
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`${ESP32_IP}/status`);
        if (res.data.alarm && !status.alarm) {
          setHistory(prev => [{ time: new Date().toLocaleTimeString(), msg: "BREACH DETECTED" }, ...prev]);
        }
        setStatus(res.data);
      } catch (e) { console.log("ESP32 Offline"); }
    }, 3000);
    return () => clearInterval(interval);
  }, [status.alarm]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans p-4 overflow-x-hidden">
      
      {/* Cinematic Intro */}
      <div ref={introLogo} className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-50 bg-[#0f172a]">
         <Zap size={100} className="text-yellow-400 mb-6 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]" />
         <h1 className="text-5xl font-black tracking-[0.5em] text-white italic">A.E.G.I.S.</h1>
      </div>

      <div ref={mainUI} className="max-w-[1600px] mx-auto opacity-0 space-y-4">
        
        {/* Top Header Bar */}
        <header className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl flex justify-between items-center backdrop-blur-md">
          <div className="flex items-center gap-6">
            <h2 className="text-2xl font-black italic tracking-tighter text-yellow-400">A.E.G.I.S.</h2>
            <div className="h-8 w-[1px] bg-slate-800" />
            <div className="flex gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
               <span className="flex items-center gap-2"><Server size={14}/> Node: 192.168.0.109</span>
               <span className="flex items-center gap-2 text-emerald-500"><Radio size={14} className="animate-pulse"/> Signal: Strong</span>
            </div>
          </div>
          <div className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-[0.2em] border ${status.alarm ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-emerald-500/20 border-emerald-500 text-emerald-500'}`}>
            {status.alarm ? "CRITICAL BREACH" : "Grid Synchronized"}
          </div>
        </header>

        <div className="grid grid-cols-12 gap-4">
          
          {/* Left Wing: System Parameters */}
          <div className="col-span-3 space-y-4">
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl">
               <h3 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Users size={14}/> Security Personnel</h3>
               {contacts.map((c, i) => (
                 <div key={i} className="mb-3 p-3 bg-slate-950/50 rounded-lg border border-slate-800/50">
                    <p className="text-[10px] text-yellow-400 font-bold mb-1">NODE_{i+1}</p>
                    <p className="text-xs font-bold">{c.name || "UNASSIGNED"}</p>
                 </div>
               ))}
            </div>

            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl">
               <h3 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Sliders size={14}/> Logic Sensitivity</h3>
               <input type="range" min="500" max="3000" value={sliderVal} onChange={(e) => setSliderVal(e.target.value)} className="w-full accent-yellow-400 opacity-70 mb-2" />
               <div className="flex justify-between text-[9px] font-bold text-slate-500">
                  <span>FAST RESPONSE</span>
                  <span className="text-yellow-400">{sliderVal}MS</span>
                  <span>HEAVY FILTER</span>
               </div>
            </div>
          </div>

          {/* Center Wing: Live Telemetry */}
          <div className="col-span-6 space-y-4">
            <div className="bg-black border border-slate-800 rounded-xl h-[450px] relative overflow-hidden flex items-center justify-center">
               <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0)_50%,rgba(0,0,0,0.5)_50%),linear-gradient(90deg,rgba(255,0,0,0.05),rgba(0,255,0,0.02),rgba(0,0,255,0.05))] bg-[length:100%_4px,3px_100%] pointer-events-none"></div>
               <Shield size={180} className={`${status.alarm ? 'text-red-500 animate-pulse' : 'text-slate-900'} transition-all duration-700`} />
               <div className="absolute top-4 left-4 flex gap-2">
                  <div className="px-3 py-1 bg-slate-900 border border-slate-700 rounded text-[9px] font-bold">LSR_1: ON</div>
                  <div className="px-3 py-1 bg-slate-900 border border-slate-700 rounded text-[9px] font-bold">LSR_2: ON</div>
               </div>
               <div className="absolute bottom-4 right-4 text-right">
                  <p className="text-[9px] font-bold text-slate-600 uppercase italic">Encrypted Secure Link v4.2</p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => axios.post(`${ESP32_IP}/set_mode?mode=SECURITY`)} className="p-6 bg-yellow-500 text-black font-black text-xs tracking-[0.3em] rounded-xl hover:bg-yellow-400 transition-all flex items-center justify-center gap-3 active:scale-95">
                <Power size={18}/> ACTIVATE GRID
              </button>
              <button onClick={() => axios.post(`${ESP32_IP}/clear_alarm`)} className="p-6 bg-slate-800 text-white font-black text-xs tracking-[0.3em] rounded-xl hover:bg-slate-700 transition-all flex items-center justify-center gap-3 active:scale-95">
                <RotateCcw size={18}/> SYSTEM RESET
              </button>
            </div>
          </div>

          {/* Right Wing: Logs & Health */}
          <div className="col-span-3 space-y-4">
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl h-[350px] flex flex-col">
               <h3 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Database size={14}/> Event Database</h3>
               <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {history.map((h, i) => (
                    <div key={i} className="text-[10px] p-2 bg-slate-950 border-l-2 border-red-500 font-mono">
                       <span className="opacity-40">{h.time}</span> <span className="text-red-400">{h.msg}</span>
                    </div>
                  ))}
                  <div className="text-[10px] p-2 bg-slate-950 border-l-2 border-emerald-500 font-mono">
                     <span className="opacity-40">02:15:01</span> SYSTEM_IDLE
                  </div>
               </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl">
               <h3 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Cpu size={14}/> System Health</h3>
               <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-bold uppercase"><span>CPU Load</span><span>14%</span></div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-yellow-500 w-[14%]"/></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-bold uppercase"><span>Memory</span><span>242kb</span></div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[70%]"/></div>
                  </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;