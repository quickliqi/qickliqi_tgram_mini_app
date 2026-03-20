"use client"

import { useState } from "react"
import { Search, MapPin, AlertTriangle, Home } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group"
import type { Property } from "@/lib/types"

interface PropertiesViewProps {
  properties: Property[]
}

// Demo properties if none loaded
const demoProperties: Property[] = [
  {
    id: "dp1",
    address: "1547 Desert Vista Dr",
    city: "Phoenix",
    state: "AZ",
    zipcode: "85008",
    bedrooms: 4,
    bathrooms: 2,
    sqft: 1850,
    estimated_value: 285000,
    arv: 325000,
    distress_score: 82,
    tax_delinquent: true,
    tax_delinquent_amount: 4500,
    vacancy_flag: true,
    probate_flag: false,
    foreclosure_status: "pre-foreclosure",
    scraped_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "dp2",
    address: "892 Sunflower Lane",
    city: "Scottsdale",
    state: "AZ",
    zipcode: "85254",
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2200,
    estimated_value: 420000,
    arv: 485000,
    distress_score: 68,
    tax_delinquent: false,
    vacancy_flag: true,
    probate_flag: true,
    scraped_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "dp3",
    address: "234 Cactus Road",
    city: "Tempe",
    state: "AZ",
    zipcode: "85281",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1400,
    estimated_value: 195000,
    arv: 245000,
    distress_score: 55,
    tax_delinquent: true,
    tax_delinquent_amount: 2800,
    vacancy_flag: false,
    probate_flag: false,
    scraped_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function PropertiesView({ properties }: PropertiesViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  
  const displayProperties = properties.length > 0 ? properties : demoProperties

  const filteredProperties = displayProperties.filter(property => {
    const query = searchQuery.toLowerCase()
    return (
      property.address.toLowerCase().includes(query) ||
      property.city.toLowerCase().includes(query) ||
      property.zipcode.includes(query)
    )
  })

  const formatCurrency = (value?: number) => {
    if (!value) return "N/A"
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  }

  const getDistressColor = (score?: number) => {
    if (!score) return "text-muted-foreground"
    if (score >= 70) return "text-destructive"
    if (score >= 50) return "text-warning"
    return "text-success"
  }

  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Properties</h2>
        <Badge variant="secondary">{filteredProperties.length} found</Badge>
      </div>

      <InputGroup>
        <InputGroupAddon>
          <Search className="h-4 w-4" />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Search by address, city, or zip..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </InputGroup>

      <div className="flex flex-col gap-2">
        {filteredProperties.length === 0 ? (
          <Empty>
            <Home className="h-10 w-10 text-muted-foreground" />
            <EmptyTitle>No properties found</EmptyTitle>
            <EmptyDescription>
              {searchQuery ? "Try a different search term" : "Start the swarm to discover distressed properties"}
            </EmptyDescription>
          </Empty>
        ) : (
          filteredProperties.map(property => (
            <Card key={property.id} className="overflow-hidden">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{property.address}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{property.city}, {property.state} {property.zipcode}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{property.bedrooms} bed</span>
                      <span>{property.bathrooms} bath</span>
                      <span>{property.sqft?.toLocaleString()} sqft</span>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {property.tax_delinquent && (
                        <Badge variant="outline" className="text-[10px] border-destructive/50 text-destructive">
                          Tax Delinquent
                        </Badge>
                      )}
                      {property.vacancy_flag && (
                        <Badge variant="outline" className="text-[10px]">Vacant</Badge>
                      )}
                      {property.probate_flag && (
                        <Badge variant="outline" className="text-[10px]">Probate</Badge>
                      )}
                      {property.foreclosure_status && property.foreclosure_status !== 'none' && (
                        <Badge variant="outline" className="text-[10px] border-warning/50 text-warning-foreground">
                          {property.foreclosure_status}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className={`h-3 w-3 ${getDistressColor(property.distress_score)}`} />
                      <span className={`text-sm font-bold ${getDistressColor(property.distress_score)}`}>
                        {property.distress_score || 0}
                      </span>
                    </div>
                    <Progress value={property.distress_score || 0} className="h-1.5 w-12" />
                    <span className="text-[10px] text-muted-foreground">Distress</span>
                    
                    <div className="mt-2 text-right">
                      <p className="text-xs font-medium">{formatCurrency(property.estimated_value)}</p>
                      <p className="text-[10px] text-muted-foreground">Est. Value</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
