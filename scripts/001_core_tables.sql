-- QUICKLIQI - CORE TABLES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Properties table
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zipcode TEXT NOT NULL,
  county TEXT,
  bedrooms INTEGER,
  bathrooms DECIMAL(3,1),
  sqft INTEGER,
  lot_size DECIMAL(10,2),
  year_built INTEGER,
  property_type TEXT,
  estimated_value DECIMAL(12,2),
  arv DECIMAL(12,2),
  estimated_repairs DECIMAL(12,2),
  mao DECIMAL(12,2),
  equity_percentage DECIMAL(5,2),
  tax_delinquent BOOLEAN DEFAULT FALSE,
  tax_delinquent_amount DECIMAL(12,2),
  ownership_length_months INTEGER,
  price_drop_percentage DECIMAL(5,2),
  vacancy_flag BOOLEAN DEFAULT FALSE,
  foreclosure_status TEXT,
  probate_flag BOOLEAN DEFAULT FALSE,
  distress_score INTEGER,
  source TEXT,
  scraped_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sellers table
CREATE TABLE IF NOT EXISTS sellers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  email TEXT,
  mailing_address TEXT,
  motivation_level INTEGER CHECK (motivation_level BETWEEN 1 AND 10),
  situation_type TEXT,
  timeline TEXT,
  asking_price DECIMAL(12,2),
  last_contact_at TIMESTAMPTZ,
  contact_attempts INTEGER DEFAULT 0,
  preferred_contact_method TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buyers table
CREATE TABLE IF NOT EXISTS buyers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT,
  contact_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  buy_box_zipcodes TEXT[],
  buy_box_cities TEXT[],
  buy_box_states TEXT[],
  property_types TEXT[],
  min_bedrooms INTEGER,
  max_bedrooms INTEGER,
  min_sqft INTEGER,
  max_sqft INTEGER,
  max_price DECIMAL(12,2),
  min_arv DECIMAL(12,2),
  preferred_structures TEXT[],
  target_roi_percentage DECIMAL(5,2),
  max_repairs DECIMAL(12,2),
  total_deals_closed INTEGER DEFAULT 0,
  total_deals_pitched INTEGER DEFAULT 0,
  close_rate DECIMAL(5,2),
  average_response_time_hours DECIMAL(5,1),
  reliability_score INTEGER CHECK (reliability_score BETWEEN 0 AND 100),
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  proof_of_funds_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deals table
CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  seller_id UUID REFERENCES sellers(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL,
  deal_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'lead',
  contract_price DECIMAL(12,2),
  assignment_fee DECIMAL(12,2),
  arv DECIMAL(12,2),
  estimated_repairs DECIMAL(12,2),
  mao DECIMAL(12,2),
  end_buyer_price DECIMAL(12,2),
  contract_date DATE,
  inspection_deadline DATE,
  closing_date DATE,
  actual_close_date DATE,
  negotiation_strategy TEXT,
  winning_script_id UUID,
  confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
  notes TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buyer matches table
CREATE TABLE IF NOT EXISTS buyer_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
  match_reasons JSONB,
  zipcode_match BOOLEAN DEFAULT FALSE,
  city_match BOOLEAN DEFAULT FALSE,
  state_match BOOLEAN DEFAULT FALSE,
  price_in_range BOOLEAN DEFAULT FALSE,
  property_type_match BOOLEAN DEFAULT FALSE,
  structure_preference_match BOOLEAN DEFAULT FALSE,
  similar_deals_closed INTEGER DEFAULT 0,
  similar_deals_rejected INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(deal_id, buyer_id)
);

-- Telemetry: Pitch events
CREATE TABLE IF NOT EXISTS deal_pitch_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  buyer_match_id UUID REFERENCES buyer_matches(id) ON DELETE SET NULL,
  pitch_method TEXT,
  pitch_template_id TEXT,
  message_content TEXT,
  deal_type TEXT,
  property_zipcode TEXT,
  property_type TEXT,
  asking_price DECIMAL(12,2),
  arv DECIMAL(12,2),
  pitched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Telemetry: Rejection events
CREATE TABLE IF NOT EXISTS deal_rejection_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  pitch_event_id UUID REFERENCES deal_pitch_events(id) ON DELETE SET NULL,
  rejection_reason TEXT,
  rejection_notes TEXT,
  offered_price DECIMAL(12,2),
  counter_offer DECIMAL(12,2),
  rejected_at TIMESTAMPTZ DEFAULT NOW()
);

-- Telemetry: Closures
CREATE TABLE IF NOT EXISTS deal_closures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  final_price DECIMAL(12,2),
  assignment_fee_collected DECIMAL(12,2),
  deal_structure TEXT,
  negotiation_strategy_used TEXT,
  key_success_factors JSONB,
  time_to_close_days INTEGER,
  property_zipcode TEXT,
  property_type TEXT,
  bedrooms INTEGER,
  closed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Negotiation scripts
CREATE TABLE IF NOT EXISTS negotiation_scripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  deal_structure TEXT,
  situation_type TEXT,
  script_content TEXT NOT NULL,
  ai_coaching_prompts JSONB,
  times_used INTEGER DEFAULT 0,
  success_rate DECIMAL(5,2),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Swarm activity log
CREATE TABLE IF NOT EXISTS swarm_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zipcode TEXT,
  properties_found INTEGER,
  deals_analyzed INTEGER,
  buyers_matched INTEGER,
  status TEXT DEFAULT 'running',
  error_message TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_properties_zipcode ON properties(zipcode);
CREATE INDEX IF NOT EXISTS idx_properties_city_state ON properties(city, state);
CREATE INDEX IF NOT EXISTS idx_properties_distress_score ON properties(distress_score DESC);
CREATE INDEX IF NOT EXISTS idx_buyers_is_active ON buyers(is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_deals_status ON deals(status);
CREATE INDEX IF NOT EXISTS idx_buyer_matches_confidence ON buyer_matches(confidence_score DESC);
