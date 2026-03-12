-- QuickLiqi: Deal Intelligence Graph Schema
-- Target: Supabase / PostgreSQL

-- 1. Properties Table
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    address TEXT NOT NULL,
    city TEXT,
    state TEXT,
    zip TEXT,
    arv NUMERIC(12, 2),
    estimated_repairs NUMERIC(12, 2),
    sqft INTEGER,
    lot_size NUMERIC(10, 2),
    year_built INTEGER,
    equity_percent NUMERIC(5, 2),
    tax_delinquent BOOLEAN DEFAULT FALSE,
    price_drops INTEGER DEFAULT 0,
    distress_score NUMERIC(5, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Sellers Table
CREATE TABLE IF NOT EXISTS sellers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID REFERENCES properties(id),
    name TEXT,
    phone TEXT,
    email TEXT,
    motivation_level INTEGER CHECK (motivation_level BETWEEN 1 AND 10),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Buyers Table (The "Buy Box")
CREATE TABLE IF NOT EXISTS buyers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    company_name TEXT,
    phone TEXT,
    email TEXT,
    target_zip_codes TEXT[], -- Array of zips
    max_purchase_price NUMERIC(12, 2),
    min_equity_requirement NUMERIC(5, 2),
    preferred_property_types TEXT[],
    historical_win_rate NUMERIC(5, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Deals Table
CREATE TABLE IF NOT EXISTS deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID REFERENCES properties(id),
    status TEXT DEFAULT 'HUNTING' CHECK (status IN ('HUNTING', 'ANALYZING', 'NEGOTIATING', 'CONTRACTED', 'DISPOSITION', 'CLOSED', 'DEAD')),
    mao NUMERIC(12, 2),
    assignment_fee NUMERIC(12, 2) DEFAULT 5000,
    contract_price NUMERIC(12, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Intelligence Graph (Telemetry)
CREATE TABLE IF NOT EXISTS deal_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES deals(id),
    buyer_id UUID REFERENCES buyers(id),
    interaction_type TEXT CHECK (interaction_type IN ('PITCHED_TO', 'REJECTED_BECAUSE', 'CLOSED_WITH')),
    reason TEXT,
    sentiment_score NUMERIC(3, 2), -- AI analyzed sentiment from call/text
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Functions: Auto-Scoring Distress
CREATE OR REPLACE FUNCTION calculate_distress_score()
RETURNS TRIGGER AS $$
BEGIN
    -- Distress Score Logic:
    -- Equity < 20% = +2 points
    -- Tax Delinquent = +5 points
    -- Price Drops > 2 = +3 points
    NEW.distress_score := 
        (CASE WHEN NEW.equity_percent < 20 THEN 2 ELSE 0 END) +
        (CASE WHEN NEW.tax_delinquent THEN 5 ELSE 0 END) +
        (CASE WHEN NEW.price_drops > 2 THEN 3 ELSE 0 END);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_calculate_distress
BEFORE INSERT OR UPDATE ON properties
FOR EACH ROW EXECUTE FUNCTION calculate_distress_score();

-- 7. Function: Update Match Confidence
CREATE OR REPLACE FUNCTION get_buyer_match_score(p_deal_id UUID, p_buyer_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_score NUMERIC := 100;
    v_rejections INTEGER;
BEGIN
    -- Base score from zip match (simplified)
    -- Deduct for historical rejections
    SELECT COUNT(*) INTO v_rejections 
    FROM deal_interactions 
    WHERE buyer_id = p_buyer_id AND interaction_type = 'REJECTED_BECAUSE';
    
    v_score := v_score - (v_rejections * 10);
    RETURN GREATEST(v_score, 0);
END;
$$ LANGUAGE plpgsql;
