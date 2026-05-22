-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE,
    wechat_openid VARCHAR(64) UNIQUE,
    alipay_openid VARCHAR(64) UNIQUE,
    nickname VARCHAR(64),
    avatar_url TEXT,
    role VARCHAR(16) DEFAULT 'guest',
    credits INT DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(16) NOT NULL,
    external_id VARCHAR(128),
    platform_url TEXT,
    title VARCHAR(512) NOT NULL,
    category VARCHAR(128),
    sub_category VARCHAR(128),
    brand VARCHAR(128),
    style VARCHAR(128),
    color VARCHAR(64),
    material VARCHAR(64),
    attributes JSONB DEFAULT '{}',
    image_urls JSONB DEFAULT '[]',
    thumbnail_url TEXT,
    embedding vector(256),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_source ON products(source);

-- Product matches
CREATE TABLE IF NOT EXISTS product_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recognized_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    matched_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    similarity_score FLOAT NOT NULL,
    match_method VARCHAR(32) DEFAULT 'embedding',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(recognized_product_id, matched_product_id)
);

-- Price snapshots
CREATE TABLE IF NOT EXISTS price_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    platform VARCHAR(16) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    original_price DECIMAL(10, 2),
    coupon_amount DECIMAL(10, 2) DEFAULT 0,
    shipping_fee DECIMAL(8, 2) DEFAULT 0,
    in_stock BOOLEAN DEFAULT TRUE,
    seller_name VARCHAR(128),
    seller_rating DECIMAL(3, 2),
    shop_type VARCHAR(32) DEFAULT 'regular',
    sales_volume INT DEFAULT 0,
    product_url TEXT,
    affiliate_url TEXT,
    snapshot_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_product_time ON price_snapshots (product_id, snapshot_at DESC);
CREATE INDEX IF NOT EXISTS idx_price_platform ON price_snapshots (platform);

-- Search records
CREATE TABLE IF NOT EXISTS search_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    image_url TEXT,
    recognized_attrs JSONB,
    raw_filter_text TEXT,
    structured_filter JSONB,
    result_count INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Favorites
CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- Price alerts
CREATE TABLE IF NOT EXISTS price_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    target_price DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT TRUE,
    last_triggered TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
