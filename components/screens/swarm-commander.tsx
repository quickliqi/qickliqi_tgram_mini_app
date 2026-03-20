"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Radar, Play, Square, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SwarmCommanderProps {
  onDeploy: (city: string, state: string) => void
  isRunning: boolean
}

const terminalLines = [
  "Initializing swarm agents...",
  "Connecting to county tax records API...",
  "Scanning MLS expired listings...",
  "Cross-referencing foreclosure filings...",
  "Analyzing distress indicators...",
  "Calculating MAO for 47 properties...",
  "Matching to buyer database...",
  "Generating disposition strategy...",
  "Swarm deployment complete.",
]

export function SwarmCommander({ onDeploy, isRunning }: SwarmCommanderProps) {
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [showTerminal, setShowTerminal] = useState(false)
  const [terminalIndex, setTerminalIndex] = useState(0)
  const [displayedLines, setDisplayedLines] = useState<string[]>([])

  useEffect(() => {
    if (isRunning && showTerminal && terminalIndex < terminalLines.length) {
      const timer = setTimeout(() => {
        setDisplayedLines(prev => [...prev, terminalLines[terminalIndex]])
        setTerminalIndex(prev => prev + 1)
      }, 600 + Math.random() * 400)
      return () => clearTimeout(timer)
    }
  }, [isRunning, showTerminal, terminalIndex])

  const handleDeploy = () => {
    if (city && state) {
      setShowTerminal(true)
      setDisplayedLines([])
      setTerminalIndex(0)
      onDeploy(city, state)
    }
  }

  const handleStop = () => {
    setShowTerminal(false)
    setDisplayedLines([])
    setTerminalIndex(0)
  }

  return (
    <div className="flex flex-col gap-4 px-4">
      {/* Glassmorphic Input Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-5"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20">
            <Radar className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Swarm Commander</h2>
            <p className="text-xs text-slate-400">Deploy AI agents to target market</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Label htmlFor="city" className="text-xs text-slate-400 mb-1.5 block">City</Label>
              <Input
                id="city"
                placeholder="Phoenix"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-slate-900/50 border-slate-700/50 text-white placeholder:text-slate-500 h-11 rounded-xl"
              />
            </div>
            <div className="w-24">
              <Label htmlFor="state" className="text-xs text-slate-400 mb-1.5 block">State</Label>
              <Input
                id="state"
                placeholder="AZ"
                maxLength={2}
                value={state}
                onChange={(e) => setState(e.target.value.toUpperCase())}
                className="bg-slate-900/50 border-slate-700/50 text-white placeholder:text-slate-500 h-11 rounded-xl uppercase"
              />
            </div>
          </div>

          <Button
            onClick={isRunning ? handleStop : handleDeploy}
            disabled={!isRunning && (!city || !state)}
            className={`w-full h-12 rounded-xl font-semibold transition-all ${
              isRunning 
                ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30" 
                : "bg-amber-500 text-slate-900 hover:bg-amber-400 glow-amber"
            }`}
          >
            {isRunning ? (
              <>
                <Square className="h-4 w-4 mr-2" />
                Stop Swarm
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Deploy Swarm
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {/* Labor Illusion Terminal */}
      <AnimatePresence>
        {showTerminal && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700/50">
              <Terminal className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-mono text-slate-400">swarm_terminal</span>
              <div className="ml-auto flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-500/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
              </div>
            </div>
            
            <div className="p-4 font-mono text-xs space-y-1.5 max-h-48 overflow-y-auto hide-scrollbar">
              {displayedLines.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2"
                >
                  <span className="text-emerald-400 shrink-0">{">"}</span>
                  <span className="text-slate-300">{line}</span>
                </motion.div>
              ))}
              {isRunning && terminalIndex < terminalLines.length && (
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">{">"}</span>
                  <span className="terminal-cursor text-emerald-400">_</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
