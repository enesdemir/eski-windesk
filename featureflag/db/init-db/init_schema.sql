-- 1. Applications Table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Customer Instances Table
CREATE TABLE customer_instances (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    licence_key TEXT [],
    app_id INT REFERENCES applications(id) ON DELETE CASCADE,
    UNIQUE (app_id, name)  -- Ensures unique names within each app
);

-- 3. Customer Instance Stages Table
CREATE TABLE customer_instances_stages (
    id SERIAL PRIMARY KEY,
    customer_instance_id INT REFERENCES customer_instances(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (customer_instance_id, name) -- Ensures unique stage names within each instance
);
-- 6. Releases Table
CREATE TABLE releases (
    id SERIAL PRIMARY KEY,
    customer_instance_stage_id INT REFERENCES customer_instances_stages(id) ON DELETE CASCADE,
    version VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_releases_stage_id_version ON releases(customer_instance_stage_id, version);

-- 3.5 Customer Instance Key Limiters Table
CREATE TABLE customer_instances_key_limiters (
    id SERIAL PRIMARY KEY,
    customer_instance_id INT REFERENCES customer_instances(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key VARCHAR(255) NOT NULL,
    "limit" INT DEFAULT 0, -- Quoted limit to avoid SQL keyword conflict
    current_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (customer_instance_id, key) -- Ensures unique key limiters within each instance
);

-- 4. Feature Flags Table
CREATE TABLE feature_flags (
    id SERIAL PRIMARY KEY,
    app_id INT REFERENCES applications(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (app_id, key)  -- Ensures unique keys within each project
);

-- 5. Feature Flag Values Table (Associating Feature Flags with Stages & Instances)
-- Each flag can be toggled on/off for each stage
CREATE TABLE feature_flags_values (
    id SERIAL PRIMARY KEY,
    feature_flag_id INT REFERENCES feature_flags(id) ON DELETE CASCADE,
    stage_id INT REFERENCES customer_instances_stages(id) ON DELETE CASCADE,
    is_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    customer_instance_id INT REFERENCES customer_instances(id) ON DELETE CASCADE,
    UNIQUE (feature_flag_id, stage_id)  -- Ensures unique association per flag-stage
);

-- Create a view to access feature flag values from customer instance
CREATE VIEW customer_instance_feature_flags_values AS
SELECT
    ffv.id AS feature_flag_value_id,
    ffv.customer_instance_id,
    ci.name AS customer_instance_name,
    ff.id AS feature_flag_id,
    ff.key AS feature_flag_name,
    ffv.is_enabled,
    ffv.stage_id,
    cis.name AS stage_name
FROM
    feature_flags_values ffv
JOIN
    customer_instances ci ON ci.id = ffv.customer_instance_id
JOIN
    feature_flags ff ON ffv.feature_flag_id = ff.id
JOIN
    customer_instances_stages cis ON ffv.stage_id = cis.id;

-- Create a view to join customer instance stages and releases
CREATE VIEW customer_instance_stages_releases AS
SELECT
    cis.id AS stage_id,
    cis.customer_instance_id,
    cis.name AS stage_name,
    r.id AS release_id,
    r.version,
    r.created_at AS release_created_at,
    r.updated_at AS release_updated_at
FROM
    customer_instances_stages cis
LEFT JOIN
    releases r ON cis.id = r.customer_instance_stage_id;

-- 🔹 INDEXES (PostGraphile Optimization)
CREATE INDEX ON feature_flags_values(stage_id);
CREATE INDEX ON feature_flags_values(customer_instance_id);
CREATE INDEX ON feature_flags_values(feature_flag_id);

-- Function: Allows GraphQL Filtering by customerInstanceId
CREATE FUNCTION get_customer_instance_feature_flags_values(customer_instance_id INT)
RETURNS TABLE (
    feature_flag_value_id INT,
    customer_instance_id INT,
    customer_instance_name TEXT,
    feature_flag_id INT,
    feature_flag_name TEXT,
    is_enabled BOOLEAN,
    stage_id INT,
    stage_name TEXT
) AS $$
    SELECT 
        feature_flag_value_id,
        customer_instance_id,
        customer_instance_name,
        feature_flag_id,
        feature_flag_name,
        is_enabled,
        stage_id,
        stage_name
    FROM customer_instance_feature_flags_values 
    WHERE customer_instance_id = get_customer_instance_feature_flags_values.customer_instance_id;
$$ LANGUAGE sql STABLE;

-- Function to get customer instance stages and their releases by customer instance ID
CREATE FUNCTION get_customer_instance_stages_releases(customer_instance_id INT)
RETURNS TABLE (
    stage_id INT,
    customer_instance_id INT,
    stage_name VARCHAR,
    release_id INT,
    version VARCHAR,
    release_created_at TIMESTAMP,
    release_updated_at TIMESTAMP
) AS $$
    SELECT 
        stage_id,
        customer_instance_id,
        stage_name,
        release_id,
        version,
        release_created_at,
        release_updated_at
    FROM customer_instance_stages_releases 
    WHERE customer_instance_id = get_customer_instance_stages_releases.customer_instance_id;
$$ LANGUAGE sql STABLE;

-- 7. Versions Table
CREATE TABLE versions (
    id SERIAL PRIMARY KEY,
    app_id INT REFERENCES applications(id) ON DELETE CASCADE,
    version_number VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_app_id_version ON versions(app_id, version_number);


-- 🔹 AUTO UPDATE `updated_at` FIELD WHEN ROW CHANGES
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply `updated_at` trigger to necessary tables
CREATE TRIGGER update_app_modtime
BEFORE UPDATE ON applications
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_customer_instance_modtime
BEFORE UPDATE ON customer_instances
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_stage_modtime
BEFORE UPDATE ON customer_instances_stages
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_feature_flag_modtime
BEFORE UPDATE ON feature_flags
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_feature_flag_values_modtime
BEFORE UPDATE ON feature_flags_values
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_releases_modtime
BEFORE UPDATE ON releases
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_version_modtime
BEFORE UPDATE ON versions
FOR EACH ROW EXECUTE FUNCTION update_timestamp();



-- ENV TABLE
-- 🔹 1. Create Environment Variables Table
CREATE TABLE customer_instance_stage_env_vars (
    id SERIAL PRIMARY KEY,
    customer_instance_id INT NOT NULL,
    stage_name VARCHAR(255) NOT NULL,
    env_json JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (customer_instance_id, stage_name),
    FOREIGN KEY (customer_instance_id, stage_name)
        REFERENCES customer_instances_stages(customer_instance_id, name)
        ON DELETE CASCADE
);

-- 🔹 2. Index for faster lookup
CREATE INDEX idx_env_vars_instance_stage
    ON customer_instance_stage_env_vars(customer_instance_id, stage_name);

-- 🔹 3. Trigger to auto-update `updated_at`
CREATE TRIGGER update_env_vars_modtime
BEFORE UPDATE ON customer_instance_stage_env_vars
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- 🔹 4. Function to get env JSON by instance and stage
CREATE FUNCTION get_customer_instance_stage_env_json(
    _customer_instance_id INT,
    _stage_name VARCHAR
)
RETURNS JSONB AS $$
    SELECT env_json
    FROM customer_instance_stage_env_vars
    WHERE customer_instance_id = _customer_instance_id
      AND stage_name = _stage_name;
$$ LANGUAGE sql STABLE;
