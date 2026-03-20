-- QUICKLIQI AUTONOMOUS WHOLESALING SYSTEM
-- STEP 1: SQL DATABASE SCHEMA

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CORE TABLES
-- ============================================

-- Properties table - stores all scraped property data
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zipcode TEXT NOT NULL,
  county TEXT,
  
  -- Property details
  bedrooms INTEGER,
  bathrooms DECIMAL(3,1),
  sqft INTEGER,
  lot_size DECIMAL(10,2),
  year_built INTEGER,
  property_type TEXT,
  
  -- Financial data
  estimated_value DECIMAL(12,2),
  arv DECIMAL(12,2),
  estimated_repairs DECIMAL(12,2),
  mao DECIMAL(12,2),
  
  -- Distress indicators
  equity_percentage DECIMAL(5,2),
  tax_delinquent BOOLEAN DEFAULT FALSE,
  tax_delinquent_amount DECIMAL(12,2),
  ownership_length_months INTEGER,
  price_drop_percentage DECIMAL(5,2),
  vacancy_flag BOOLEAN DEFAULT FALSE,
  foreclosure_status TEXT,
  probate_flag BOOLEAN DEFAULT FALSE,
  
  -- Computed scores
  distress_score INTEGER,
  
  -- Metadata
  source TEXT,
  scraped_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sellers table - property owners/motivated sellers
CREATE TABLE IF NOT EXISTS sellers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  
  -- Contact info
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  email TEXT,
  mailing_address TEXT,
  
  -- Seller profile
  motivation_level INTEGER CHECK (motivation_level BETWEEN 1 AND 10),
  situation_type TEXT, -- probate, divorce, foreclosure, tired_landlord, etc.
  timeline TEXT, -- immediate, 30_days, 60_days, flexible
  asking_price DECIMAL(12,2),
  
  -- Communication tracking
  last_contact_at TIMESTAMPTZ,
  contact_attempts INTEGER DEFAULT 0,
  preferred_contact_method TEXT,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buyers table - cash buyers and investors
CREATE TABLE IF NOT EXISTS buyers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Company/Contact info
  company_name TEXT,
  contact_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  
  -- Buy box criteria
  buy_box_zipcodes TEXT[], -- Array of target zipcodes
  buy_box_cities TEXT[],
  buy_box_states TEXT[],
  property_types TEXT[], -- SFR, MFR, land, commercial
  min_bedrooms INTEGER,
  max_bedrooms INTEGER,
  min_sqft INTEGER,
  max_sqft INTEGER,
  max_price DECIMAL(12,2),
  min_arv DECIMAL(12,2),
  
  -- Investment preferences
  preferred_structures TEXT[], -- cash, sub_to, novation, seller_finance
  target_roi_percentage DECIMAL(5,2),
  max_repairs DECIMAL(12,2),
  
  -- Performance metrics
  total_deals_closed INTEGER DEFAULT 0,
  total_deals_pitched INTEGER DEFAULT 0,
  close_rate DECIMAL(5,2),
  average_response_time_hours DECIMAL(5,1),
  reliability_score INTEGER CHECK (reliability_score BETWEEN 0 AND 100),
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  proof_of_funds_verified BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deals table - tracks wholesaling transactions
CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  seller_id UUID REFERENCES sellers(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL,
  
  -- Deal structure
  deal_type TEXT NOT NULL, -- assignment, double_close, novation, sub_to
  status TEXT NOT NULL DEFAULT 'lead', -- lead, negotiating, under_contract, assigned, closed, dead
  
  -- Financial terms
  contract_price DECIMAL(12,2),
  assignment_fee DECIMAL(12,2),
  arv DECIMAL(12,2),
  estimated_repairs DECIMAL(12,2),
  mao DECIMAL(12,2),
  end_buyer_price DECIMAL(12,2),
  
  -- Dates
  contract_date DATE,
  inspection_deadline DATE,
  closing_date DATE,
  actual_close_date DATE,
  
  -- Deal intelligence
  negotiation_strategy TEXT, -- emotional_appeal, logic_based, urgency, rapport
  winning_script_id UUID,
  confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
  
  -- Notes
  notes TEXT,
  rejection_reason TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buyer matches - links deals to potential buyers with confidence scores
CREATE TABLE IF NOT EXISTS buyer_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  
  -- Match scoring
  confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
  match_reasons JSONB, -- Array of reasons why this buyer matches
  
  -- Geographic match
  zipcode_match BOOLEAN DEFAULT FALSE,
  city_match BOOLEAN DEFAULT FALSE,
  state_match BOOLEAN DEFAULT FALSE,
  
  -- Criteria match
  price_in_range BOOLEAN DEFAULT FALSE,
  property_type_match BOOLEAN DEFAULT FALSE,
  structure_preference_match BOOLEAN DEFAULT FALSE,
  
  -- Historical performance
  similar_deals_closed INTEGER DEFAULT 0,
  similar_deals_rejected INTEGER DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'pending', -- pending, pitched, interested, passed, closed
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(deal_id, buyer_id)
);

-- ============================================
-- TELEMETRY TABLES (Deal Intelligence Graph)
-- ============================================

-- Tracks every pitch made to a buyer
CREATE TABLE IF NOT EXISTS deal_pitch_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  buyer_match_id UUID REFERENCES buyer_matches(id) ON DELETE SET NULL,
  
  -- Pitch details
  pitch_method TEXT, -- email, sms, call, blast
  pitch_template_id TEXT,
  message_content TEXT,
  
  -- Deal snapshot at time of pitch
  deal_type TEXT,
  property_zipcode TEXT,
  property_type TEXT,
  asking_price DECIMAL(12,2),
  arv DECIMAL(12,2),
  
  pitched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tracks rejections with reasons
CREATE TABLE IF NOT EXISTS deal_rejection_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  pitch_event_id UUID REFERENCES deal_pitch_events(id) ON DELETE SET NULL,
  
  -- Rejection details
  rejection_reason TEXT, -- price_too_high, wrong_area, repairs_too_much, deal_structure, timing, other
  rejection_notes TEXT,
  
  -- Context at rejection
  offered_price DECIMAL(12,2),
  counter_offer DECIMAL(12,2),
  
  rejected_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tracks successful closures
CREATE TABLE IF NOT EXISTS deal_closures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES buyers(id) ON DELETE CASCADE,
  
  -- Closure details
  final_price DECIMAL(12,2),
  assignment_fee_collected DECIMAL(12,2),
  deal_structure TEXT,
  
  -- Success factors
  negotiation_strategy_used TEXT,
  key_success_factors JSONB,
  time_to_close_days INTEGER,
  
  -- For learning
  property_zipcode TEXT,
  property_type TEXT,
  bedrooms INTEGER,
  
  closed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NEGOTIATION SCRIPTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS negotiation_scripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- opener, objection_handler, closer, battlecard
  deal_structure TEXT, -- cash, sub_to, novation, seller_finance
  situation_type TEXT, -- probate, foreclosure, divorce, tired_landlord
  
  script_content TEXT NOT NULL,
  ai_coaching_prompts JSONB,
  
  -- Performance tracking
  times_used INTEGER DEFAULT 0,
  success_rate DECIMAL(5,2),
  
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SWARM ACTIVITY LOG
-- ============================================

CREATE TABLE IF NOT EXISTS swarm_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  agent_name TEXT NOT NULL, -- scraper-agent, edge-function-agent, devops-agent, negotiator-bot
  action_type TEXT NOT NULL,
  
  -- Target location
  city TEXT,
  state TEXT,
  zipcode TEXT,
  
  -- Results
  properties_found INTEGER,
  deals_analyzed INTEGER,
  buyers_matched INTEGER,
  
  -- Status
  status TEXT DEFAULT 'running', -- running, completed, failed
  error_message TEXT,
  
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ============================================
-- DATABASE FUNCTIONS
-- ============================================

-- Function: Calculate distress score (0-100)
CREATE OR REPLACE FUNCTION calculate_distress_score(
  p_equity_percentage DECIMAL,
  p_tax_delinquent BOOLEAN,
  p_ownership_length_months INTEGER,
  p_price_drop_percentage DECIMAL,
  p_vacancy_flag BOOLEAN
) RETURNS INTEGER AS $$
DECLARE
  score INTEGER := 0;
BEGIN
  -- High equity = less distressed (inverse relationship)
  IF p_equity_percentage IS NOT NULL THEN
    IF p_equity_percentage >= 50 THEN
      score := score + 20;
    ELSIF p_equity_percentage >= 30 THEN
      score := score + 10;
    END IF;
  END IF;
  
  -- Tax delinquent = +25 points
  IF p_tax_delinquent THEN
    score := score + 25;
  END IF;
  
  -- Long ownership = higher motivation (tired landlord)
  IF p_ownership_length_months IS NOT NULL THEN
    IF p_ownership_length_months >= 120 THEN -- 10+ years
      score := score + 20;
    ELSIF p_ownership_length_months >= 60 THEN -- 5+ years
      score := score + 10;
    END IF;
  END IF;
  
  -- Price drops indicate motivation
  IF p_price_drop_percentage IS NOT NULL THEN
    IF p_price_drop_percentage >= 15 THEN
      score := score + 20;
    ELSIF p_price_drop_percentage >= 10 THEN
      score := score + 15;
    ELSIF p_price_drop_percentage >= 5 THEN
      score := score + 10;
    END IF;
  END IF;
  
  -- Vacant property = +15 points
  IF p_vacancy_flag THEN
    score := score + 15;
  END IF;
  
  RETURN LEAST(score, 100);
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate buyer match confidence (0-100)
CREATE OR REPLACE FUNCTION calculate_buyer_match_confidence(
  p_buyer_id UUID,
  p_deal_id UUID
) RETURNS INTEGER AS $$
DECLARE
  v_confidence INTEGER := 0;
  v_deal RECORD;
  v_buyer RECORD;
  v_property RECORD;
  v_historical_closes INTEGER;
  v_historical_rejections INTEGER;
  v_similar_closes INTEGER;
BEGIN
  -- Get deal info
  SELECT * INTO v_deal FROM deals WHERE id = p_deal_id;
  IF NOT FOUND THEN RETURN 0; END IF;
  
  -- Get buyer info
  SELECT * INTO v_buyer FROM buyers WHERE id = p_buyer_id;
  IF NOT FOUND THEN RETURN 0; END IF;
  
  -- Get property info
  SELECT * INTO v_property FROM properties WHERE id = v_deal.property_id;
  
  -- Geographic match (up to 30 points)
  IF v_property.zipcode = ANY(v_buyer.buy_box_zipcodes) THEN
    v_confidence := v_confidence + 30;
  ELSIF v_property.city = ANY(v_buyer.buy_box_cities) THEN
    v_confidence := v_confidence + 20;
  ELSIF v_property.state = ANY(v_buyer.buy_box_states) THEN
    v_confidence := v_confidence + 10;
  END IF;
  
  -- Price in range (up to 20 points)
  IF v_deal.assignment_fee IS NOT NULL AND v_buyer.max_price IS NOT NULL THEN
    IF (v_deal.contract_price + v_deal.assignment_fee) <= v_buyer.max_price THEN
      v_confidence := v_confidence + 20;
    END IF;
  END IF;
  
  -- Deal structure match (up to 15 points)
  IF v_deal.deal_type = ANY(v_buyer.preferred_structures) THEN
    v_confidence := v_confidence + 15;
  END IF;
  
  -- Property type match (up to 10 points)
  IF v_property.property_type = ANY(v_buyer.property_types) THEN
    v_confidence := v_confidence + 10;
  END IF;
  
  -- Historical performance (up to 25 points)
  SELECT COUNT(*) INTO v_similar_closes
  FROM deal_closures dc
  WHERE dc.buyer_id = p_buyer_id
    AND dc.property_zipcode = v_property.zipcode;
  
  IF v_similar_closes >= 3 THEN
    v_confidence := v_confidence + 25;
  ELSIF v_similar_closes >= 1 THEN
    v_confidence := v_confidence + 15;
  END IF;
  
  -- Penalize for rejections
  SELECT COUNT(*) INTO v_historical_rejections
  FROM deal_rejection_events dre
  JOIN deals d ON dre.deal_id = d.id
  JOIN properties p ON d.property_id = p.id
  WHERE dre.buyer_id = p_buyer_id
    AND p.zipcode = v_property.zipcode;
  
  v_confidence := v_confidence - (v_historical_rejections * 5);
  
  RETURN GREATEST(LEAST(v_confidence, 100), 0);
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate MAO (Maximum Allowable Offer)
CREATE OR REPLACE FUNCTION calculate_mao(
  p_arv DECIMAL,
  p_repairs DECIMAL,
  p_assignment_fee DECIMAL
) RETURNS DECIMAL AS $$
BEGIN
  -- MAO = (ARV * 0.70) - Repairs - Assignment Fee
  RETURN (p_arv * 0.70) - COALESCE(p_repairs, 0) - COALESCE(p_assignment_fee, 10000);
END;
$$ LANGUAGE plpgsql;

-- Trigger: Auto-calculate distress score on property insert/update
CREATE OR REPLACE FUNCTION trigger_calculate_distress_score()
RETURNS TRIGGER AS $$
BEGIN
  NEW.distress_score := calculate_distress_score(
    NEW.equity_percentage,
    NEW.tax_delinquent,
    NEW.ownership_length_months,
    NEW.price_drop_percentage,
    NEW.vacancy_flag
  );
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS properties_distress_score_trigger ON properties;
CREATE TRIGGER properties_distress_score_trigger
  BEFORE INSERT OR UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION trigger_calculate_distress_score();

-- Trigger: Auto-calculate MAO on property update
CREATE OR REPLACE FUNCTION trigger_calculate_mao()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.arv IS NOT NULL AND NEW.estimated_repairs IS NOT NULL THEN
    NEW.mao := calculate_mao(NEW.arv, NEW.estimated_repairs, 10000);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS properties_mao_trigger ON properties;
CREATE TRIGGER properties_mao_trigger
  BEFORE INSERT OR UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION trigger_calculate_mao();

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_properties_zipcode ON properties(zipcode);
CREATE INDEX IF NOT EXISTS idx_properties_city_state ON properties(city, state);
CREATE INDEX IF NOT EXISTS idx_properties_distress_score ON properties(distress_score DESC);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_buyers_buy_box_zipcodes ON buyers USING GIN(buy_box_zipcodes);
CREATE INDEX IF NOT EXISTS idx_buyers_is_active ON buyers(is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_buyers_close_rate ON buyers(close_rate DESC);

CREATE INDEX IF NOT EXISTS idx_deals_status ON deals(status);
CREATE INDEX IF NOT EXISTS idx_deals_property_id ON deals(property_id);
CREATE INDEX IF NOT EXISTS idx_deals_created_at ON deals(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_buyer_matches_confidence ON buyer_matches(confidence_score DESC);
CREATE INDEX IF NOT EXISTS idx_buyer_matches_deal_id ON buyer_matches(deal_id);
CREATE INDEX IF NOT EXISTS idx_buyer_matches_buyer_id ON buyer_matches(buyer_id);

CREATE INDEX IF NOT EXISTS idx_pitch_events_deal_id ON deal_pitch_events(deal_id);
CREATE INDEX IF NOT EXISTS idx_pitch_events_buyer_id ON deal_pitch_events(buyer_id);
CREATE INDEX IF NOT EXISTS idx_pitch_events_pitched_at ON deal_pitch_events(pitched_at DESC);

CREATE INDEX IF NOT EXISTS idx_rejection_events_buyer_id ON deal_rejection_events(buyer_id);
CREATE INDEX IF NOT EXISTS idx_closures_buyer_id ON deal_closures(buyer_id);
CREATE INDEX IF NOT EXISTS idx_closures_zipcode ON deal_closures(property_zipcode);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_pitch_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_rejection_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiation_scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE swarm_activity_log ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated access (bot and frontend)
CREATE POLICY "Allow authenticated read on properties" ON properties
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert on properties" ON properties
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated update on properties" ON properties
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on sellers" ON sellers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated all on sellers" ON sellers
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on buyers" ON buyers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated all on buyers" ON buyers
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on deals" ON deals
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated all on deals" ON deals
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on buyer_matches" ON buyer_matches
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated all on buyer_matches" ON buyer_matches
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on pitch_events" ON deal_pitch_events
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert on pitch_events" ON deal_pitch_events
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated read on rejection_events" ON deal_rejection_events
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert on rejection_events" ON deal_rejection_events
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated read on closures" ON deal_closures
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert on closures" ON deal_closures
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated read on scripts" ON negotiation_scripts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated all on scripts" ON negotiation_scripts
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on swarm_log" ON swarm_activity_log
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert on swarm_log" ON swarm_activity_log
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated update on swarm_log" ON swarm_activity_log
  FOR UPDATE TO authenticated USING (true);

-- Service role policies (for backend/bot operations)
CREATE POLICY "Service role full access properties" ON properties
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access sellers" ON sellers
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access buyers" ON buyers
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access deals" ON deals
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access buyer_matches" ON buyer_matches
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access pitch_events" ON deal_pitch_events
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access rejection_events" ON deal_rejection_events
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access closures" ON deal_closures
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access scripts" ON negotiation_scripts
  FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access swarm_log" ON swarm_activity_log
  FOR ALL TO service_role USING (true);
