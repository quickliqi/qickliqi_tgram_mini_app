"use client"

import { useState, useEffect } from "react"
import { Bot, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SwarmActivity } from "@/lib/types"

interface ActivityFeedProps {
  activities: SwarmActivity[]
}

const statusIcons = {
  running: Loader2,
  completed: CheckCircle,
  error: AlertCircle,
}

const statusColors = {
  running: "text-primary",
  completed: "text-success",
  error: "text-destructive",
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const formatTime = (date: string) => {
    if (!mounted) return "--:--"
    const d = new Date(date)
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <Card className="mx-4">
      <CardHeader className="pb-2 pt-3 px-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          Swarm Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="px-3 pb-3">
        <ScrollArea className="h-[180px]">
          <div className="flex flex-col gap-2">
            {activities.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                No recent activity. Start the swarm to begin.
              </p>
            ) : (
              activities.map(activity => {
                const StatusIcon = statusIcons[activity.status as keyof typeof statusIcons] || Bot
                const iconColor = statusColors[activity.status as keyof typeof statusColors] || "text-muted-foreground"
                
                return (
                  <div 
                    key={activity.id}
                    className="flex items-start gap-2 rounded-lg bg-muted/50 p-2"
                  >
                    <StatusIcon className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor} ${activity.status === 'running' ? 'animate-spin' : ''}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium truncate">
                          {activity.agent_name}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {formatTime(activity.started_at)}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {activity.action_type}
                        {activity.city && ` in ${activity.city}, ${activity.state}`}
                      </p>
                      {(activity.properties_found || activity.buyers_matched) && (
                        <div className="flex items-center gap-2 mt-1 text-[10px]">
                          {activity.properties_found && (
                            <span className="text-primary">{activity.properties_found} properties</span>
                          )}
                          {activity.buyers_matched && (
                            <span className="text-success">{activity.buyers_matched} matches</span>
                          )}
                        </div>
                      )}
                      {activity.error_message && (
                        <p className="text-[10px] text-destructive mt-1">{activity.error_message}</p>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
