"use client"

import { Activity, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  swarmStatus: 'idle' | 'running' | 'error'
  onToggleSwarm: () => void
}

export function Header({ swarmStatus, onToggleSwarm }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between bg-background/95 px-4 py-3 backdrop-blur-sm safe-area-top">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">QuickLiqi</h1>
          <p className="text-xs text-muted-foreground">Autonomous Wholesaling</p>
        </div>
      </div>
      <Button
        variant={swarmStatus === 'running' ? 'destructive' : 'default'}
        size="sm"
        onClick={onToggleSwarm}
        className="gap-1.5"
      >
        <Activity className={`h-4 w-4 ${swarmStatus === 'running' ? 'animate-pulse' : ''}`} />
        {swarmStatus === 'running' ? 'Stop' : 'Start'} Swarm
      </Button>
    </header>
  )
}
