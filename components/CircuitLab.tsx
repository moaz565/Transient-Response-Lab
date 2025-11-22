
import React, { useState, useEffect } from 'react';
import { RotateCcw, Zap, Activity, Clock, Settings2 } from 'lucide-react';

const CircuitLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'RC' | 'RL'>('RC');
  const [isSwitchClosed, setIsSwitchClosed] = useState(false);
  const [resistance, setResistance] = useState(10); // Ohms
  const [capacitance, setCapacitance] = useState(100); // uF
  const [inductance, setInductance] = useState(100); // mH
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [voltage, setVoltage] = useState(10); // Volts
  const [time, setTime] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Constants for simulation speed
  const DT = 0.05; 
  const MAX_TIME = 10;

  // Animation Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isAnimating) {
      interval = setInterval(() => {
        setTime(prev => {
          if (prev >= MAX_TIME) {
            setIsAnimating(false);
            return prev;
          }
          return prev + DT;
        });
      }, 20);
    }
    return () => clearInterval(interval);
  }, [isAnimating]);

  const toggleSwitch = () => {
    setIsSwitchClosed(!isSwitchClosed);
    setTime(0);
    setIsAnimating(true);
  };

  const reset = () => {
    setTime(0);
    setIsAnimating(false);
    setIsSwitchClosed(false);
  };

  const handleTabChange = (tab: 'RC' | 'RL') => {
    setActiveTab(tab);
    reset();
  };

  // Calculate Tau (Time Constant)
  // RC: Tau = R * C (scaled: capacitance / 1000 to make visual time readable)
  // RL: Tau = L / R (scaled: inductance / 100)
  const tau = activeTab === 'RC' 
    ? resistance * (capacitance / 1000) 
    : (inductance / 100) / resistance;

  // Calculate Current Value based on time and switch state
  // Formula: V(t) = Final + (Initial - Final) * e^(-t/tau)
  const calculateValue = (t: number) => {
    const final = isSwitchClosed ? voltage : 0;
    const initial = isSwitchClosed ? 0 : voltage;
    
    // Safety check for tau = 0
    if (tau === 0) return final;
    
    return final + (initial - final) * Math.exp(-t / tau);
  };

  const currentValue = calculateValue(time);
  
  // Generate Graph Points
  const generatePoints = () => {
    let points = "";
    const width = 300;
    const height = 150;
    
    for (let t = 0; t <= time; t += 0.1) {
      const val = calculateValue(t);
      const x = (t / MAX_TIME) * width;
      // Map 0-10V to height-0
      const y = height - (val / 10) * height; 
      points += `${x},${y} `;
    }
    return points;
  };

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto bg-slate-50 rounded-xl shadow-xl overflow-hidden border border-slate-200 font-sans">
      
      {/* Header */}
      <div className="bg-blue-600 p-4 md:p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 rounded-lg shadow-inner">
                <Activity size={28} />
            </div>
            <div>
                <h2 className="text-xl font-bold">Transient Response Lab</h2>
                <p className="text-blue-200 text-xs uppercase tracking-wider font-medium">Circuit Simulation & Analysis</p>
            </div>
        </div>
        
        <div className="flex bg-blue-800/50 rounded-lg p-1 backdrop-blur-sm">
          <button 
            onClick={() => handleTabChange('RC')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'RC' ? 'bg-white text-blue-700 shadow-md' : 'text-blue-100 hover:bg-blue-700/50'}`}
          >
            RC (Capacitor)
          </button>
          <button 
            onClick={() => handleTabChange('RL')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'RL' ? 'bg-white text-blue-700 shadow-md' : 'text-blue-100 hover:bg-blue-700/50'}`}
          >
            RL (Inductor)
          </button>
        </div>
      </div>

      <div className="p-6 grid lg:grid-cols-2 gap-8">
        
        {/* Left Column: Circuit & Controls */}
        <div className="space-y-6">
          
          {/* Circuit Visualization (Abstract) */}
          <div className="relative bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-8 bg-slate-50 border-b border-slate-200 flex items-center px-4">
                 <div className="flex gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                     <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                     <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                 </div>
                 <div className="mx-auto text-xs font-mono text-slate-500 font-bold tracking-widest">SCHEMATIC</div>
            </div>
            
            <div className="flex items-center justify-center p-8 pt-12 min-h-[240px]">
                <svg width="300" height="180" viewBox="0 0 240 160" className="drop-shadow-sm">
                {/* Wire paths */}
                <path d="M 40 120 L 40 40 L 80 40" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M 120 40 L 200 40 L 200 120 L 40 120" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                
                {/* Battery */}
                <g className="transition-opacity duration-300">
                    <line x1="30" y1="90" x2="50" y2="90" stroke="#334155" strokeWidth="2" />
                    <line x1="20" y1="70" x2="60" y2="70" stroke="#334155" strokeWidth="4" />
                    <text x="10" y="85" className="text-xs font-bold fill-slate-600" style={{ fontSize: '10px' }}>10V</text>
                </g>

                {/* Switch */}
                <circle cx="80" cy="40" r="4" fill="#fff" stroke="#334155" strokeWidth="2" />
                <circle cx="120" cy="40" r="4" fill="#fff" stroke="#334155" strokeWidth="2" />
                <line 
                    x1="80" y1="40" 
                    x2="115" y2={isSwitchClosed ? 40 : 15} 
                    stroke="#ef4444" 
                    strokeWidth="3" 
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-out origin-left"
                />
                <text x="85" y="20" className="text-[10px] fill-red-500 font-bold uppercase tracking-wider">SW1</text>

                {/* Component (C or L) */}
                {activeTab === 'RC' ? (
                    <g transform="translate(180, 70)">
                    {/* Capacitor Symbol */}
                    <line x1="0" y1="0" x2="40" y2="0" stroke="none" />
                    <line x1="20" y1="-15" x2="20" y2="35" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" /> {/* Plate 1 */}
                    <line x1="20" y1="-15" x2="20" y2="-20" stroke="#334155" strokeWidth="3" />
                    <line x1="20" y1="35" x2="20" y2="50" stroke="#334155" strokeWidth="3" />
                    
                    {/* Charge Indicator Glow */}
                    <line x1="10" y1="10" x2="30" y2="10" stroke="#60a5fa" strokeWidth="12" strokeOpacity={currentValue/15} className="transition-all duration-75" /> 
                    
                    <line x1="10" y1="10" x2="30" y2="10" stroke="#334155" strokeWidth="2" strokeLinecap="round"/> {/* Plate 1 line */}
                    <line x1="10" y1="18" x2="30" y2="18" stroke="#334155" strokeWidth="2" strokeLinecap="round"/> {/* Plate 2 line */}
                    <text x="35" y="15" className="text-sm fill-blue-600 font-bold">C</text>
                    </g>
                ) : (
                    <g transform="translate(190, 60)">
                    {/* Inductor Symbol (Coils) */}
                    <path d="M 10 0 Q 25 0 25 10 Q 25 20 10 20 M 10 20 Q 25 20 25 30 Q 25 40 10 40 M 10 40 Q 25 40 25 50 Q 25 60 10 60" 
                            fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
                    <line x1="10" y1="0" x2="10" y2="-20" stroke="#334155" strokeWidth="3" />
                    <line x1="10" y1="60" x2="10" y2="80" stroke="#334155" strokeWidth="3" />
                    
                    {/* Magnetic Field Lines (Visual approximation) */}
                    <path d="M -5 10 Q -15 30 -5 50" fill="none" stroke="#60a5fa" strokeWidth="2" strokeOpacity={currentValue/12} />
                    <path d="M -12 10 Q -22 30 -12 50" fill="none" stroke="#60a5fa" strokeWidth="2" strokeOpacity={currentValue/15} />

                    <text x="30" y="35" className="text-sm fill-blue-600 font-bold">L</text>
                    </g>
                )}

                {/* Resistor */}
                <g transform="translate(140, 30)">
                    <path d="M 0 10 L 5 0 L 15 20 L 25 0 L 35 20 L 45 0 L 50 10" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                    <text x="20" y="-10" className="text-xs font-bold fill-slate-600">R</text>
                </g>
                </svg>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 text-slate-800 font-semibold border-b border-slate-100 pb-3">
                <Settings2 size={20} className="text-slate-400" />
                <h3>Parameters</h3>
            </div>
            
            <div className="space-y-5">
              <div className="group">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-slate-600 group-hover:text-blue-600 transition-colors">Resistance (R)</span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-mono font-bold">{resistance} Ω</span>
                </div>
                <input 
                  type="range" min="1" max="50" value={resistance} 
                  onChange={(e) => {setResistance(Number(e.target.value)); reset();}}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-500 transition-all"
                />
              </div>

              {activeTab === 'RC' ? (
                <div className="group">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-600 group-hover:text-blue-600 transition-colors">Capacitance (C)</span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-mono font-bold">{capacitance} µF</span>
                  </div>
                  <input 
                    type="range" min="10" max="500" value={capacitance} 
                    onChange={(e) => {setCapacitance(Number(e.target.value)); reset();}}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-500 transition-all"
                  />
                </div>
              ) : (
                <div className="group">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-600 group-hover:text-blue-600 transition-colors">Inductance (L)</span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-mono font-bold">{inductance} mH</span>
                  </div>
                  <input 
                    type="range" min="10" max="500" value={inductance} 
                    onChange={(e) => {setInductance(Number(e.target.value)); reset();}}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-500 transition-all"
                  />
                </div>
              )}
            </div>
            
            <div className="pt-4 flex gap-3">
               <button 
                onClick={toggleSwitch}
                className={`flex-1 py-3 rounded-lg font-bold text-sm shadow-sm active:scale-95 flex items-center justify-center gap-2 transition-all ${isSwitchClosed ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100'}`}
               >
                 <Zap size={18} className={isSwitchClosed ? "fill-red-600" : ""} />
                 {isSwitchClosed ? 'OPEN SWITCH' : 'CLOSE SWITCH'}
               </button>
               <button onClick={reset} className="p-3 text-slate-500 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-blue-600 rounded-lg transition-colors shadow-sm active:scale-95" title="Reset Simulation">
                 <RotateCcw size={20} />
               </button>
            </div>
          </div>
        </div>

        {/* Right Column: Graphs & Data */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-end mb-6 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-700 flex items-center gap-2 text-lg">
                    <Activity size={20} className="text-blue-500"/>
                    Oscilloscope
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                    {activeTab === 'RC' ? 'Measuring Capacitor Voltage v(t)' : 'Measuring Inductor Current i(t)'}
                </p>
              </div>
              <div className="text-3xl font-mono font-bold text-blue-600 tabular-nums tracking-tight">
                {currentValue.toFixed(2)} <span className="text-lg text-slate-400 font-sans font-medium">{activeTab === 'RC' ? 'V' : 'A'}</span>
              </div>
            </div>

            {/* Graph Area */}
            <div className="relative h-56 bg-slate-50 rounded-lg border border-slate-200 overflow-hidden group">
               {/* Grid Lines */}
               <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 pointer-events-none">
                 {[...Array(5)].map((_, i) => (
                   <div key={`h-${i}`} className="border-t border-slate-200/60 w-full absolute" style={{top: `${i*25}%`}}></div>
                 ))}
                 {[...Array(5)].map((_, i) => (
                    <div key={`v-${i}`} className="border-l border-slate-200/60 h-full absolute" style={{left: `${i*25}%`}}></div>
                 ))}
               </div>

               {/* The Curve */}
               <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 300 150">
                 {/* Gradient definition */}
                 <defs>
                    <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                    </linearGradient>
                 </defs>
                 
                 {/* Fill Area under curve */}
                 <path 
                   d={`M 0 150 L 0 ${isSwitchClosed ? 150 : 0} ${generatePoints()} L ${Math.min((time / MAX_TIME) * 300, 300)} 150 Z`} 
                   fill="url(#curveGradient)" 
                   stroke="none"
                 />
                 
                 {/* Main Line */}
                 <path 
                   d={`M 0 ${isSwitchClosed ? 150 : 0} ${generatePoints()}`} 
                   fill="none" 
                   stroke="#2563eb" 
                   strokeWidth="2.5"
                   vectorEffect="non-scaling-stroke"
                   className="drop-shadow-sm"
                 />
                 
                 {/* Current Point Dot */}
                 {time > 0 && (
                     <circle 
                        cx={(time/MAX_TIME)*300} 
                        cy={150 - (currentValue / 10) * 150} 
                        r="3" 
                        fill="#2563eb" 
                        stroke="white" 
                        strokeWidth="2" 
                     />
                 )}
               </svg>
               
               {/* Time Marker (Scanner Bar) */}
               <div 
                  className="absolute top-0 bottom-0 border-l-2 border-red-500/50 border-dashed transition-all duration-[20ms] ease-linear z-10"
                  style={{left: `${(time/MAX_TIME)*100}%`}}
               >
                 <div className="absolute -top-0 -right-10 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded shadow-sm font-mono">
                   {time.toFixed(1)}s
                 </div>
               </div>
            </div>
            
             <div className="flex justify-between text-xs text-slate-400 mt-2 font-mono px-1">
               <span>0.0s</span>
               <span className="text-slate-300">TIME (t)</span>
               <span>{MAX_TIME}.0s</span>
             </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 flex flex-col gap-6">
            <div>
                <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
                <Clock size={16} />
                Analysis
                </h4>
                <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-sm text-blue-700">Time Constant (τ):</span>
                    <span className="text-xl font-mono font-bold text-blue-900">{tau.toFixed(2)}s</span>
                </div>
                <p className="text-sm text-blue-700/80 mb-0 leading-relaxed">
                {activeTab === 'RC' 
                    ? "The capacitor takes approximately 5 time constants (5τ) to fully charge to the source voltage or discharge to zero."
                    : "The inductor opposes changes in current. It takes approximately 5 time constants (5τ) for the current to reach its steady state maximum."
                }
                </p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-blue-200 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Instantaneous Formula</div>
              <div className="font-mono text-sm text-slate-700 overflow-x-auto pb-1">
                {activeTab === 'RC' ? (
                  <div className="whitespace-nowrap">
                    v(t) = {isSwitchClosed ? '10' : '0'} + ({isSwitchClosed ? '0' : '10'} - {isSwitchClosed ? '10' : '0'})e<sup>-t/{tau.toFixed(2)}</sup>
                  </div>
                ) : (
                  <div className="whitespace-nowrap">
                    i(t) = {isSwitchClosed ? '10' : '0'} + ({isSwitchClosed ? '0' : '10'} - {isSwitchClosed ? '10' : '0'})e<sup>-t/{tau.toFixed(2)}</sup>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CircuitLab;
