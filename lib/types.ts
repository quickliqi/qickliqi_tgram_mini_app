export interface Property {
  id: string
  address: string
  city: string
  state: string
  zipcode: string
  county?: string
  bedrooms?: number
  bathrooms?: number
  sqft?: number
  lot_size?: number
  year_built?: number
  property_type?: string
  estimated_value?: number
  arv?: number
  estimated_repairs?: number
  mao?: number
  equity_percentage?: number
  tax_delinquent: boolean
  tax_delinquent_amount?: number
  ownership_length_months?: number
  price_drop_percentage?: number
  vacancy_flag: boolean
  foreclosure_status?: string
  probate_flag: boolean
  distress_score?: number
  source?: string
  scraped_at: string
  created_at: string
  updated_at: string
}

export interface Seller {
  id: string
  property_id?: string
  first_name?: string
  last_name?: string
  phone?: string
  email?: string
  mailing_address?: string
  motivation_level?: number
  situation_type?: string
  timeline?: string
  asking_price?: number
  last_contact_at?: string
  contact_attempts: number
  preferred_contact_method?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface Buyer {
  id: string
  company_name?: string
  contact_name: string
  phone?: string
  email?: string
  buy_box_zipcodes?: string[]
  buy_box_cities?: string[]
  buy_box_states?: string[]
  property_types?: string[]
  min_bedrooms?: number
  max_bedrooms?: number
  min_sqft?: number
  max_sqft?: number
  max_price?: number
  min_arv?: number
  preferred_structures?: string[]
  target_roi_percentage?: number
  max_repairs?: number
  total_deals_closed: number
  total_deals_pitched: number
  close_rate?: number
  average_response_time_hours?: number
  reliability_score?: number
  is_active: boolean
  is_verified: boolean
  proof_of_funds_verified: boolean
  created_at: string
  updated_at: string
}

export type DealStatus = 'lead' | 'contacted' | 'negotiating' | 'under_contract' | 'assigned' | 'closed' | 'dead'
export type DealType = 'assignment' | 'double_close' | 'novation' | 'subject_to' | 'lease_option'

export interface Deal {
  id: string
  property_id?: string
  seller_id?: string
  buyer_id?: string
  deal_type: DealType
  status: DealStatus
  contract_price?: number
  assignment_fee?: number
  arv?: number
  estimated_repairs?: number
  mao?: number
  end_buyer_price?: number
  contract_date?: string
  inspection_deadline?: string
  closing_date?: string
  actual_close_date?: string
  negotiation_strategy?: string
  winning_script_id?: string
  confidence_score?: number
  notes?: string
  rejection_reason?: string
  created_at: string
  updated_at: string
  property?: Property
  seller?: Seller
  buyer?: Buyer
}

export interface BuyerMatch {
  id: string
  deal_id: string
  buyer_id: string
  confidence_score?: number
  match_reasons?: Record<string, unknown>
  zipcode_match: boolean
  city_match: boolean
  state_match: boolean
  price_in_range: boolean
  property_type_match: boolean
  structure_preference_match: boolean
  similar_deals_closed: number
  similar_deals_rejected: number
  status: string
  created_at: string
  updated_at: string
  buyer?: Buyer
}

export interface SwarmActivity {
  id: string
  agent_name: string
  action_type: string
  city?: string
  state?: string
  zipcode?: string
  properties_found?: number
  deals_analyzed?: number
  buyers_matched?: number
  status: string
  error_message?: string
  started_at: string
  completed_at?: string
}

export interface DashboardStats {
  totalDeals: number
  activeDeals: number
  closedDeals: number
  totalRevenue: number
  avgAssignmentFee: number
  conversionRate: number
  propertiesScraped: number
  highDistressCount: number
}
