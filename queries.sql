-- Users
SELECT * FROM users;

-- Broker Accounts
SELECT
    id,
    user_id,
    broker_name,
    broker_user_id,
    is_active,
    created_at,
    updated_at
FROM broker_accounts;

-- Holdings
SELECT
    id,
    symbol,
    quantity,
    average_price,
    invested_value
FROM holdings;