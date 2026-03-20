/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  TrendingUp, 
  Users, 
  PhoneCall, 
  Zap, 
  Copy, 
  CheckCircle2, 
  AlertCircle,
  Terminal as TerminalIcon,
  ChevronRight,
  ArrowUpRight,
  MessageSquare,
  Mic
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type Screen = 'DASHBOARD' | 'ANALYTICS' | 'DISPOSITION' | 'NEGOTIATOR';

interface Property {
  id: string;
  address: string;
  arv: number;
  repairs: number;
  mao: number;
  score: number;
  reason: string;
}

// --- Components ---

const GlassCard = ({ children, className, onClick, ...props }: { children: React.ReactNode; className?: string; onClick?: () => void; [key: string]: any }) => (
  <motion.div 
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    {...props}
    className={cn(
      "bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 shadow-xl",
      className
    )}
  >
    {children}
  </motion.div>
);

const Terminal = ({ logs }: { logs: string[] }) => (
  <div className="bg-black/80 font-mono text-[10px] p-3 rounded-xl border border-emerald-500/30 text-emerald-400 h-32 overflow-y-auto">
    {logs.map((log, i) => (
      <div key={i} className="mb-1">
        <span className="text-emerald-600 mr-2">{'>'}</span>
        {log}
      </div>
    ))}
  </div>
);

const Waveform = ({ active }: { active: boolean }) => (
  <div className="flex items-center justify-center gap-1 h-12">
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        animate={active ? {
          height: [10, Math.random() * 40 + 10, 10],
        } : { height: 10 }}
        transition={{
          repeat: Infinity,
          duration: 0.5,
          delay: i * 0.05
        }}
        className="w-1 bg-emerald-500 rounded-full"
      />
    ))}
  </div>
);

// --- Main App ---

export default function App() {
  const [screen, setScreen] = useState<Screen>('DASHBOARD');
  const [isDeploying, setIsDeploying] = useState(false);
  const [logs, setLogs] = useState<string[]>(["System initialized...", "Waiting for deployment..."]);
  const [capturedValue, setCapturedValue] = useState(124500);
  const [selectedDeal, setSelectedDeal] = useState<Property | null>(null);

  // Live WA Deals fetched from Supabase
  const [deals, setDeals] = useState<Property[]>([]);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { data, error } = await supabase
          .from('scrape_results')
          .select('*')
          .eq('state', 'WA');
        if (error) {
          console.error('Supabase fetch error:', error);
          return;
        }
        // Transform Supabase rows into Property shape (adjust field names as needed)
        const mapped: Property[] = (data || []).map((d:any) => ({
          id: d.id || `${d.property_id}`,
          address: d.address || `${d.property_id} (WA)`,
          arv: d.list_price || 0,
          repairs: d.repair_estimate || 0,
          mao: d.mao || 0,
          score: d.ai_score || 0,
          reason: d.reason || 'Live WA Deal',
        }));
        setDeals(mapped);
      } catch (e) {
        console.error('Unexpected error fetching deals:', e);
      }
    };
    fetchDeals();
  }, []);

  const handleDeploy = () => {
    setIsDeploying(true);
    setLogs(prev => [...prev, "Initializing Agent_Scraper...", "Scanning MLS Triggers...", "Bypassing Captcha..."]);
    
    setTimeout(() => {
      setLogs(prev => [...prev, "Found 14 high-intent triggers", "Analyzing ARV via Swarm...", "Deployment Complete."]);
      setIsDeploying(false);
      // Haptic feedback simulation
      if (window.navigator.vibrate) window.navigator.vibrate(50);
    }, 3000);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Network Captured Value Ticker */}
      <div className="text-center py-4">
        <p className="text-xs uppercase tracking-widest text-white/50 mb-1">Network Captured Value</p>
        <motion.h1 
          key={capturedValue}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-emerald-400 font-mono"
        >
          ${capturedValue.toLocaleString()}
        </motion.h1>
      </div>

      {/* Market Demand Marquee */}
      <div className="relative overflow-hidden h-8 bg-white/5 flex items-center">
        <motion.div 
          animate={{ x: [-1000, 1000] }}
          transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          className="whitespace-nowrap text-[10px] text-white/40 uppercase tracking-tighter"
        >
          HOT BUYER: 30301 CASH LLC • DEMAND UP 14% IN MARIETTA • NEW DISTRESS TRIGGER: 789 PINE RD • APEX EQUITY SEEKING MULTI-FAMILY • 
        </motion.div>
      </div>

      {/* Deploy Swarm Button */}
      <GlassCard className="bg-gradient-to-br from-emerald-500/20 to-transparent border-emerald-500/30">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg">OpenClaw Swarm</h3>
            <p className="text-xs text-white/60">Multi-agent property hunting</p>
          </div>
          <Zap className={cn("w-6 h-6 text-emerald-400", isDeploying && "animate-pulse")} />
        </div>
        
        <Terminal logs={logs} />

        <button 
          onClick={handleDeploy}
          disabled={isDeploying}
          className="w-full mt-4 py-3 bg-emerald-500 text-black font-bold rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
        >
          {isDeploying ? "SWARM ACTIVE..." : "DEPLOY SWARM"}
        </button>
      </GlassCard>

      {/* Recent Triggers */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase text-white/40 px-1">Live Triggers</h4>
        {deals.map((deal) => (
          <GlassCard 
            key={deal.id} 
            onClick={() => { setSelectedDeal(deal); setScreen('ANALYTICS'); }}
            className="flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium truncate w-48">{deal.address}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded border border-red-500/30">
                  {deal.reason}
                </span>
                <span className="text-[10px] text-white/40">Score: {deal.score}</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/20" />
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => {
    if (!selectedDeal) return null;
    
    const chartData = [
      { name: 'MAO', value: selectedDeal.mao, fill: '#10b981' },
      { name: 'Repairs', value: selectedDeal.repairs, fill: '#f59e0b' },
      { name: 'Fee', value: 10000, fill: '#8b5cf6' },
      { name: 'Buffer', value: (selectedDeal.arv * 0.3) - selectedDeal.repairs - 10000, fill: '#3b82f6' }
    ];

    return (
      <div className="space-y-6">
        <button onClick={() => setScreen('DASHBOARD')} className="text-xs text-white/40 flex items-center gap-1">
          <ChevronRight className="w-4 h-4 rotate-180" /> Back to Dashboard
        </button>

        <div className="flex justify-between items-start">
          <h2 className="text-xl font-bold leading-tight">{selectedDeal.address}</h2>
          <button className="p-2 bg-white/10 rounded-lg"><Copy className="w-4 h-4" /></button>
        </div>

        {/* 70% Rule Chart */}
        <GlassCard className="h-64">
          <p className="text-xs font-bold text-white/40 mb-4 uppercase">70% Rule Breakdown (ARV: ${selectedDeal.arv.toLocaleString()})</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" stroke="#ffffff60" fontSize={10} width={60} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffffff20', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <div className="grid grid-cols-2 gap-3">
          <GlassCard className="text-center">
            <p className="text-[10px] text-white/40 uppercase">Max Allowable Offer</p>
            <p className="text-xl font-bold text-emerald-400">${selectedDeal.mao.toLocaleString()}</p>
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-[10px] text-white/40 uppercase">Est. Repairs</p>
            <p className="text-xl font-bold text-amber-400">${selectedDeal.repairs.toLocaleString()}</p>
          </GlassCard>
        </div>

        <button 
          onClick={() => setScreen('DISPOSITION')}
          className="w-full py-4 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-2"
        >
          GENERATE 1-TAP OFFER <ArrowUpRight className="w-5 h-5" />
        </button>
      </div>
    );
  };

  const renderDisposition = () => (
    <div className="space-y-6">
      <button onClick={() => setScreen('ANALYTICS')} className="text-xs text-white/40 flex items-center gap-1">
        <ChevronRight className="w-4 h-4 rotate-180" /> Back to Analysis
      </button>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Ranked Buyers</h2>
        <p className="text-sm text-white/60">Intelligence Graph: 3 Matches Found</p>
      </div>

      <div className="space-y-4">
        {[
          { name: 'Apex Equity LLC', score: 98, reason: 'Active in 30301, Prefers Fixer-Uppers', type: 'CASH' },
          { name: 'Blue Sky Holdings', score: 85, reason: 'High liquidity, Recent close nearby', type: 'CASH' },
          { name: 'Summit Capital', score: 72, reason: 'Matches sqft criteria, but 2 recent rejections', type: 'LLC' }
        ].map((buyer, i) => (
          <GlassCard key={i} className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <div className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                {buyer.score}% MATCH
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-lg font-bold">
                {buyer.name[0]}
              </div>
              <div>
                <h4 className="font-bold">{buyer.name}</h4>
                <p className="text-[10px] text-white/40 italic">{buyer.reason}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-medium">VIEW PROFILE</button>
              <button className="flex-1 py-2 bg-emerald-500 text-black rounded-lg text-xs font-bold">SEND BLAST</button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderNegotiator = () => (
    <div className="space-y-6 pb-20">
      <div className="text-center py-8">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 border-2 border-emerald-500/30">
            <PhoneCall className="w-10 h-10 text-emerald-400" />
          </div>
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-emerald-500/20"
          />
        </div>
        <h2 className="text-2xl font-bold">Seller: John Doe</h2>
        <p className="text-emerald-400 text-sm font-mono">LIVE CALL ACTIVE • 04:12</p>
      </div>

      <Waveform active={true} />

      {/* Real-time Transcription */}
      <GlassCard className="bg-black/40 border-white/5">
        <p className="text-[10px] text-white/30 uppercase mb-2">Live Transcription</p>
        <div className="space-y-3 text-sm">
          <p className="text-white/60"><span className="text-emerald-400 font-bold mr-2">SELLER:</span> "I just don't know if I can go that low, I need to pay off the mortgage..."</p>
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl"
          >
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase">AI Coaching: Sub-To Rebuttal</span>
            </div>
            <p className="text-xs italic">"John, I understand. What if we could take over those payments for you and give you a bit of cash on top? That way the debt is handled today."</p>
          </motion.div>
        </div>
      </GlassCard>

      {/* Battlecard Toggles */}
      <div className="grid grid-cols-3 gap-2">
        {['CASH', 'SUB-TO', 'NOVATION'].map((type) => (
          <button key={type} className="py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold hover:bg-white/10 transition-colors">
            {type}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-emerald-500/30">
      {/* Status Bar Padding */}
      <div className="h-6" />

      {/* Main Content */}
      <main className="px-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {screen === 'DASHBOARD' && renderDashboard()}
            {screen === 'ANALYTICS' && renderAnalytics()}
            {screen === 'DISPOSITION' && renderDisposition()}
            {screen === 'NEGOTIATOR' && renderNegotiator()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-2xl border-t border-white/10 px-6 py-4 flex justify-between items-center z-50">
        <NavButton active={screen === 'DASHBOARD'} onClick={() => setScreen('DASHBOARD')} icon={<LayoutDashboard />} label="Hub" />
        <NavButton active={screen === 'ANALYTICS'} onClick={() => setScreen('ANALYTICS')} icon={<TrendingUp />} label="Deals" />
        <div className="relative -top-8">
          <button 
            onClick={() => setScreen('NEGOTIATOR')}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all",
              screen === 'NEGOTIATOR' ? "bg-emerald-500 text-black scale-110" : "bg-white text-black"
            )}
          >
            <Mic className="w-6 h-6" />
          </button>
        </div>
        <NavButton active={screen === 'DISPOSITION'} onClick={() => setScreen('DISPOSITION')} icon={<Users />} label="Buyers" />
        <NavButton active={false} onClick={() => {}} icon={<MessageSquare />} label="Chat" />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-colors",
        active ? "text-emerald-400" : "text-white/40"
      )}
    >
      {React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5" })}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
