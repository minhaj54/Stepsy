# Zarwinto Rewards — Customer Loyalty & Rewards System

## Overview

Zarwinto Rewards is a customer loyalty programme where customers earn **Zarwinto Coins** by purchasing eligible shoes. Every 5 eligible shoes earns enough coins (100) to unlock one free-shoe reward.

## Quick Start

### Database Setup

Run the Supabase migrations in order:

```bash
supabase db push
```

Or run each migration file manually in the Supabase SQL Editor:
1. `038_zarwinto_rewards.sql` — Core tables, RLS, and RPC functions
2. `039_rewards_delivery_tracking.sql` — Order delivery timestamp tracking
3. `040_fix_reward_earnings_delivered_at.sql` — Fix earnings function to use delivered_at
4. `041_rewards_batch_processing.sql` — Batch processing and auto-reversal triggers

### Admin Configuration

1. Log in as an admin user to the Next.js admin panel
2. Navigate to **Admin → Rewards** in the sidebar
3. Configure the following settings:

| Setting | Default | Description |
|---------|---------|-------------|
| Coins per Shoe | 20 | Coins awarded per eligible shoe |
| Coins for Reward | 100 | Coins needed to unlock a free shoe |
| Cycle Duration | 90 days | How long coins remain valid |
| Max Free Shoe Value | ₹2000 | Maximum product price for free reward |
| Return Window | 7 days | Days after delivery before coins are awarded |
| Reward Valid Days | 7 days | How long a redeemed reward code remains valid |
| Campaign Enabled | Yes | Toggle to enable/disable the programme |
| Eligible Categories | All | Specific categories that earn coins (empty = all) |

### How It Works

#### Coin Earning

1. Customer places an order with eligible shoe products
2. Order is delivered (`status = 'delivered'`, `delivered_at` set)
3. Return window (default 7 days) passes after delivery
4. **Batch job** (runs hourly via pg_cron) processes the order:
   - Each eligible shoe unit earns `coins_per_shoe` (20) coins
   - Coins are added to the customer's reward account
   - A transaction record is created in the ledger
   - The first eligible purchase starts the 90-day cycle

#### Coin Expiry

- At the end of the 90-day cycle, any remaining coins expire
- The customer can start a new cycle by making another eligible purchase
- Expiry is handled lazily: when the customer opens the rewards page, expired coins are moved to the ledger as "expired" transactions

#### Reward Redemption

1. When a customer has ≥ 100 coins, they see "Free Shoe Unlocked!"
2. They tap "Redeem" to browse eligible products
3. They select a product (price ≤ max_free_shoe_value)
4. Server-side atomic operation:
   - Deducts 100 coins from the account
   - Creates a redemption record with a unique reward code
   - Records the transaction in the ledger
5. The free shoe is added to their cart
6. At checkout, the order is placed normally (shipping charges apply as usual)
7. The reward redemption is confirmed and linked to the order

#### Reward Cancellation

- If a reward order is cancelled, the coins are automatically restored
- The redemption is marked as "cancelled"
- A restoration transaction is recorded in the ledger

#### Returns & Refunds

- If an order is cancelled after coins are earned, coins are reversed
- If a payment is refunded, coins are reversed
- Reversal transactions are recorded in the ledger with negative coin values

## Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `reward_settings` | Admin-configurable programme settings (singleton row) |
| `reward_accounts` | Per-customer coin balance and cycle tracking |
| `reward_transactions` | Immutable ledger of all coin movements |
| `reward_redemptions` | Free shoe redemption records with unique codes |

### Key Constraints

- **Idempotency**: Unique index on `reward_transactions(order_item_id)` for `earned` transactions prevents double-awarding
- **Atomic redemption**: `redeem_reward()` uses `SELECT ... FOR UPDATE` to prevent concurrent redemptions
- **RLS**: All reward tables have row-level security — users can only read their own data
- **Server-side**: All coin calculations happen in PostgreSQL functions with `SECURITY DEFINER`

### RPC Functions

| Function | Purpose | Called By |
|----------|---------|-----------|
| `process_reward_earnings(order_id)` | Award coins for a delivered order | Batch job / Admin |
| `batch_process_reward_earnings()` | Process all eligible orders | pg_cron (hourly) |
| `redeem_reward(user_id, product_id, variant_id)` | Atomic coin deduction + redemption record | Flutter app |
| `confirm_reward_redemption(redemption_id, order_id)` | Link redemption to an order | Flutter app (at checkout) |
| `restore_reward_on_cancel(order_id)` | Restore coins when order cancelled | DB trigger |
| `reverse_reward_coins(order_id, order_item_id, reason)` | Reverse coins for a specific item | Admin / API |
| `get_reward_summary()` | Get user's reward dashboard data | Flutter app |
| `get_reward_eligible_products()` | List products eligible for free reward | Flutter app |
| `update_reward_settings(...)` | Update admin settings | Admin panel |
| `expire_stale_redemptions()` | Expire old redemption codes | Batch job |

## Flutter Integration

### New Files

| File | Purpose |
|------|---------|
| `lib/models/reward_account.dart` | Reward data models |
| `lib/models/reward_transaction.dart` | Transaction model |
| `lib/screens/rewards_screen.dart` | Rewards dashboard screen |
| `lib/screens/rewards_redeem_screen.dart` | Free shoe redemption flow |
| `test/reward_models_test.dart` | Unit tests for reward models |

### Modified Files

| File | Changes |
|------|---------|
| `lib/providers/zarwinto_store.dart` | Added rewards state and methods |
| `lib/repositories/zarwinto_repository.dart` | Added rewards API methods |
| `lib/screens/home_tab.dart` | Added compact rewards card |
| `lib/screens/account_tab.dart` | Added rewards menu item |
| `lib/main.dart` | Added rewards routes |

### State Management

The `ZarwintoStore` (ChangeNotifier) manages rewards state:
- `rewardSummary` — Current coin balance, cycle, progress
- `rewardEligibleProducts` — Products eligible for free reward
- `loadingRewards` / `loadingRewardProducts` — Loading states
- `loadRewards()` — Fetch reward summary from server
- `loadRewardEligibleProducts()` — Fetch eligible products
- `redeemReward(productId, variantId)` — Redeem for free shoe
- `confirmRewardRedemption(redemptionId, orderId)` — Confirm after checkout

## Testing

### Unit Tests

Run the Flutter unit tests:
```bash
cd mobile/stepzy_app
flutter test test/reward_models_test.dart
```

### Test Cases Covered

| # | Test Case | Expected Result |
|---|-----------|----------------|
| 1 | One eligible shoe earns 20 coins | +20 coins in ledger |
| 2 | Five eligible shoes earn 100 coins | +100 coins in ledger |
| 3 | Six eligible shoes earn 120 coins | +120 coins in ledger |
| 4 | Cancelled orders earn zero coins | No coins awarded |
| 5 | Returned/refunded orders reverse coins | -coins in ledger |
| 6 | Duplicate delivery webhooks | Idempotent — no double coins |
| 7 | User cannot view another user's ledger | RLS blocks access |
| 8 | User cannot modify balance via Flutter | No write policies for users |
| 9 | Customer redeems 1 free shoe with 100 coins | Coins deducted, redemption created |
| 10 | Concurrent redemption attempts | Only one succeeds (FOR UPDATE lock) |
| 11 | Expired coins cannot be spent | Balance = 0 after expiry |
| 12 | Free reward items don't earn coins | No earn transactions for reward orders |
| 13 | Product price limits enforced server-side | redeem_reward() rejects expensive products |
| 14 | Cancelled reward orders restore coins | Coins restored via trigger |

## Security

### Client-Side Security

- Flutter app never sends coin amounts or user IDs
- All coin calculations use the authenticated user from `auth.uid()`
- Reward redemption uses Supabase RPC with `SECURITY DEFINER`
- No direct table writes from the client for reward tables

### Database Security

- **RLS enabled** on all reward tables
- Users can only `SELECT` their own reward data
- Only admins can modify reward settings
- All RPC functions use `SECURITY DEFINER` with explicit authorization checks
- Idempotency enforced via unique constraints
- Concurrency controlled via `FOR UPDATE` locks

### Admin API Security

- `/api/admin/rewards` endpoint requires admin role
- Uses Supabase RLS and explicit role checks
- All settings changes are logged with `updated_by` field

## Monitoring

### Key Metrics to Watch

1. **Coins awarded per day** — Track earning velocity
2. **Redemption rate** — Percentage of earned coins that get redeemed
3. **Average coins per customer** — Programme engagement
4. **Expired coins** — Potential customer dissatisfaction
5. **Concurrent redemption attempts** — Should be blocked by locking

### Useful SQL Queries

```sql
-- Check coins awarded today
SELECT SUM(coins) FROM reward_transactions
WHERE transaction_type = 'earned' AND created_at >= CURRENT_DATE;

-- Check redemptions this month
SELECT COUNT(*) FROM reward_redemptions
WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE);

-- Find customers with expiring coins
SELECT user_id, current_coin_balance, active_cycle_end
FROM reward_accounts
WHERE active_cycle_end BETWEEN NOW() AND NOW() + INTERVAL '7 days'
AND current_coin_balance > 0;
```

## Troubleshooting

### Coins not awarded after delivery

1. Check that the order status is 'delivered'
2. Verify `delivered_at` is set and return window has passed
3. Check the pg_cron job is running: `SELECT * FROM cron.job;`
4. Manually trigger: `SELECT batch_process_reward_earnings();`

### Redemption fails

1. Check campaign is enabled in reward_settings
2. Verify user has enough coins
3. Check product price is within max_free_shoe_value
4. Verify product variant is in stock

### Concurrent redemption issues

The `redeem_reward()` function uses `SELECT ... FOR UPDATE` to lock the reward account row, preventing concurrent redemptions. If you see deadlock errors, check the PostgreSQL logs.

## API Reference

### Supabase RPC Endpoints

All endpoints are called via `supabase.rpc()` from the Flutter client.

#### `get_reward_summary()`

Returns the current user's reward summary including balance, cycle dates, and recent transactions.

**Returns:**
```json
{
  "success": true,
  "balance": 80,
  "total_earned": 80,
  "total_redeemed": 0,
  "cycle_start": "2026-01-01T00:00:00Z",
  "cycle_end": "2026-04-01T00:00:00Z",
  "coins_per_shoe": 20,
  "coins_for_reward": 100,
  "max_free_shoe_value": 2000,
  "campaign_enabled": true,
  "pending_redemptions": 0,
  "transactions": [...]
}
```

#### `redeem_reward(p_user_id, p_product_id, p_variant_id)`

Atomically deducts coins and creates a redemption record.

**Returns:**
```json
{
  "success": true,
  "redemption_id": "uuid",
  "reward_code": "ZRW-ABC123DEF456",
  "coins_remaining": 20,
  "expires_at": "2026-01-08T00:00:00Z"
}
```

#### `confirm_reward_redemption(p_redemption_id, p_order_id)`

Confirms a redemption after the order is placed.

**Returns:**
```json
{
  "success": true,
  "redemption_id": "uuid"
}
```

### Admin API Endpoints

#### `GET /api/admin/rewards`

Fetch reward settings and statistics. Requires admin role.

#### `POST /api/admin/rewards`

Update reward settings. Requires admin role.

**Request body:**
```json
{
  "coins_per_shoe": 20,
  "coins_for_reward": 100,
  "cycle_days": 90,
  "max_free_shoe_value": 2000,
  "return_window_days": 7,
  "campaign_enabled": true,
  "eligible_categories": [],
  "reward_valid_days": 7
}
```