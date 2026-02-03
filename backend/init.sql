CREATE TABLE IF NOT EXISTS exchange_rates (
    currency CHAR(3) PRIMARY KEY,
    rate NUMERIC(12,6) NOT NULL
);

INSERT INTO exchange_rates (currency, rate) VALUES
('USD', 1.0),
('BDT', 109.25),
('INR', 83.12),
('EUR', 0.92),
('GBP', 0.79),
('JPY', 150.10),
('AUD', 1.53),
('CAD', 1.36)
ON CONFLICT (currency) DO NOTHING;
