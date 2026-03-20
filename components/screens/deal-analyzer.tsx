"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Calculator, TrendingUp, Hammer, DollarSign, ChevronRight } from "lucide-react"
import type { Deal } from "@/lib/types"

interface DealAnalyzerProps {
  deals: Deal[]
  onSelectDeal: (deal: Deal) => void
}

function formatCurrency(value: number | undefined | null): string {
  if (value === undefined || value === null) return "$0"
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  }).format(value)
}

function calculateMAO(arv: number, repairs: number): number {
  // 70% rule: MAO = (ARV × 0.70) - Repairs
  return (arv * 0.70) - repairs
}

export function DealAnalyzer({ deals, onSelectDeal }: DealAnalyzerProps) {
  const [mounted, setMounted] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeDeal = deals[selectedIndex]
  
  if (!activeDeal) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
        <Calculator className="h-12 w-12 text-slate-600 mb-4" />
        <p className="text-slate-400">No deals to analyze</p>
      </div>
    )
  }

  const arv = activeDeal.arv || 0
  const repairs = activeDeal.estimated_repairs || 25000
  const assignmentFee = activeDeal.assignment_fee || 10000
  const mao = calculateMAO(arv, repairs)
  
  const maxValue = Math.max(arv, repairs, assignmentFee)
  const arvPercent = arv > 0 ? (arv / maxValue) * 100 : 0
  const repairsPercent = repairs > 0 ? (repairs / maxValue) * 100 : 0
  const feePercent = assignmentFee > 0 ? (assignmentFee / maxValue) * 100 : 0

  return (
    <div className="flex flex-col gap-4 px-4">
      {/* Deal Selector Pills */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
        {deals.slice(0, 5).map((deal, i) => (
          <button
            key={deal.id}
            onClick={() => setSelectedIndex(i)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              i === selectedIndex
                ? "bg-amber-500 text-slate-900"
                : "bg-slate-800/50 text-slate-400 hover:bg-slate-700/50"
            }`}
          >
            {deal.property?.address?.split(' ').slice(0, 2).join(' ') || `Deal ${i + 1}`}
          </button>
        ))}
      </div>

      {/* MAO Card */}
      <motion.div
        key={activeDeal.id}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20">
              <Calculator className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Deal Analysis</h2>
              <p className="text-xs text-slate-400">70% Rule Calculator</p>
            </div>
          </div>
          <button 
            onClick={() => onSelectDeal(activeDeal)}
            className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300"
          >
            Details <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Property Info */}
        <div className="bg-slate-900/50 rounded-xl p-3 mb-4">
          <p className="text-sm font-medium text-white">
            {activeDeal.property?.address || "Unknown Address"}
          </p>
          <p className="text-xs text-slate-400">
            {activeDeal.property?.city}, {activeDeal.property?.state} {activeDeal.property?.zipcode}
          </p>
        </div>

        {/* MAO Display */}
        <div className="text-center mb-6">
          <p className="text-xs text-slate-400 mb-1">Maximum Allowable Offer</p>
          <p className="text-3xl font-bold text-emerald-400 glow-emerald-text">
            {mounted ? formatCurrency(mao) : "$--"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            (ARV × 70%) - Repairs
          </p>
        </div>

        {/* Vertical Bar Chart */}
        <div className="space-y-3">
          {/* ARV */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 shrink-0">
              <TrendingUp className="h-4 w-4 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">ARV</span>
                <span className="text-xs font-medium text-white">{mounted ? formatCurrency(arv) : "$--"}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${arvPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-amber-500 rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Repairs */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20 shrink-0">
              <Hammer className="h-4 w-4 text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Repair Estimate</span>
                <span className="text-xs font-medium text-white">{mounted ? formatCurrency(repairs) : "$--"}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${repairsPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                  className="h-full bg-red-500 rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Assignment Fee */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 shrink-0">
              <DollarSign className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Assignment Fee</span>
                <span className="text-xs font-medium text-white">{mounted ? formatCurrency(assignmentFee) : "$--"}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${feePercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Deal Spread Summary */}
        <div className="mt-5 pt-4 border-t border-slate-700/50 grid grid-cols-2 gap-3">
          <div className="bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-400 mb-0.5">Spread</p>
            <p className="text-sm font-semibold text-white">
              {mounted ? formatCurrency((arv * 0.70) - mao) : "$--"}
            </p>
          </div>
          <div className="bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-400 mb-0.5">ROI</p>
            <p className="text-sm font-semibold text-emerald-400">
              {mao > 0 ? `${((assignmentFee / mao) * 100).toFixed(1)}%` : "0%"}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
