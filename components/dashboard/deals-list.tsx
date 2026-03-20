"use client"

import { useState } from "react"
import { Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { DealCard } from "./deal-card"
import type { Deal, DealStatus } from "@/lib/types"

interface DealsListProps {
  deals: Deal[]
  onDealClick: (deal: Deal) => void
}

const tabs: { value: DealStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'lead', label: 'Leads' },
  { value: 'negotiating', label: 'Active' },
  { value: 'under_contract', label: 'Contract' },
  { value: 'closed', label: 'Closed' },
]

export function DealsList({ deals, onDealClick }: DealsListProps) {
  const [activeTab, setActiveTab] = useState<DealStatus | 'all'>('all')

  const filteredDeals = activeTab === 'all' 
    ? deals 
    : deals.filter(deal => {
        if (activeTab === 'negotiating') {
          return ['contacted', 'negotiating'].includes(deal.status)
        }
        return deal.status === activeTab
      })

  return (
    <div className="flex flex-col gap-3 px-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Deals Pipeline</h2>
        <Button variant="ghost" size="sm" className="h-8 gap-1.5">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as DealStatus | 'all')}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {tabs.map(tab => (
            <TabsTrigger 
              key={tab.value} 
              value={tab.value}
              className="text-xs"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      
      <div className="flex flex-col gap-2">
        {filteredDeals.length === 0 ? (
          <Empty>
            <EmptyTitle>No deals found</EmptyTitle>
            <EmptyDescription>
              {activeTab === 'all' 
                ? 'Start the swarm to find new deals'
                : `No deals with status "${tabs.find(t => t.value === activeTab)?.label}"`
              }
            </EmptyDescription>
          </Empty>
        ) : (
          filteredDeals.map(deal => (
            <DealCard 
              key={deal.id} 
              deal={deal} 
              onClick={() => onDealClick(deal)}
            />
          ))
        )}
      </div>
    </div>
  )
}
