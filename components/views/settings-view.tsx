"use client"

import { useState } from "react"
import { MapPin, Bell, Bot, Database, Shield, Moon, ChevronRight, Zap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"

export function SettingsView() {
  const [notifications, setNotifications] = useState(true)
  const [autoMatch, setAutoMatch] = useState(true)
  const [autoPitch, setAutoPitch] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  const settingsSections = [
    {
      title: "Swarm Configuration",
      icon: Bot,
      settings: [
        {
          label: "Auto-Match Buyers",
          description: "Automatically match new deals to buyers",
          value: autoMatch,
          onChange: setAutoMatch,
        },
        {
          label: "Auto-Pitch Deals",
          description: "Send deal pitches to matched buyers automatically",
          value: autoPitch,
          onChange: setAutoPitch,
        },
      ],
    },
    {
      title: "Notifications",
      icon: Bell,
      settings: [
        {
          label: "Push Notifications",
          description: "Get notified about new deals and matches",
          value: notifications,
          onChange: setNotifications,
        },
      ],
    },
    {
      title: "Appearance",
      icon: Moon,
      settings: [
        {
          label: "Dark Mode",
          description: "Use dark theme",
          value: darkMode,
          onChange: (val: boolean) => {
            setDarkMode(val)
            document.documentElement.classList.toggle('dark', val)
          },
        },
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-4 px-4">
      <h2 className="text-lg font-semibold">Settings</h2>

      {/* Target Markets */}
      <Card>
        <CardHeader className="pb-2 pt-3 px-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Target Markets
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 pb-3">
          <FieldGroup>
            <Field>
              <FieldLabel className="text-xs">Active Markets</FieldLabel>
              <div className="flex flex-wrap gap-1 mt-1">
                <Badge>Phoenix, AZ</Badge>
                <Badge>Scottsdale, AZ</Badge>
                <Badge>Tempe, AZ</Badge>
                <Badge variant="outline" className="cursor-pointer">+ Add</Badge>
              </div>
            </Field>
            <Field>
              <FieldLabel className="text-xs">Target Zipcodes</FieldLabel>
              <Input 
                placeholder="Enter zipcodes (comma separated)"
                defaultValue="85004, 85008, 85251, 85281"
                className="text-sm"
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Settings Sections */}
      {settingsSections.map(section => (
        <Card key={section.title}>
          <CardHeader className="pb-2 pt-3 px-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <section.icon className="h-4 w-4 text-primary" />
              {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 pb-3">
            <div className="flex flex-col gap-3">
              {section.settings.map((setting, idx) => (
                <div key={setting.label}>
                  {idx > 0 && <Separator className="mb-3" />}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{setting.label}</p>
                      <p className="text-xs text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch
                      checked={setting.value}
                      onCheckedChange={setting.onChange}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Quick Links */}
      <Card>
        <CardContent className="p-0">
          <button className="flex w-full items-center justify-between p-3 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Data Sources</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
          <Separator />
          <button className="flex w-full items-center justify-between p-3 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Privacy & Security</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
          <Separator />
          <button className="flex w-full items-center justify-between p-3 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">API Integrations</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </CardContent>
      </Card>

      {/* Version Info */}
      <div className="text-center py-4">
        <p className="text-xs text-muted-foreground">QuickLiqi v1.0.0</p>
        <p className="text-xs text-muted-foreground">Autonomous Wholesaling System</p>
      </div>
    </div>
  )
}
