-- V3: Change customer ID from auto-increment BIGINT to ULID (VARCHAR 26)

-- Drop foreign key from audit table first
ALTER TABLE customers_aud DROP CONSTRAINT IF EXISTS pk_customers_aud;

-- Alter customers table: drop auto-increment, change type
ALTER TABLE customers ALTER COLUMN id VARCHAR(26) NOT NULL;

-- Alter audit table to match
ALTER TABLE customers_aud ALTER COLUMN id VARCHAR(26) NOT NULL;

-- Re-add composite PK on audit table
ALTER TABLE customers_aud ADD CONSTRAINT pk_customers_aud PRIMARY KEY (id, rev);

