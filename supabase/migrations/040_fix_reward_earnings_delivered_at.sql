-- ============================================================
-- Migration 040: Zarwinto Rewards — fix process_reward_earnings
-- to use delivered_at and proper return window checking
-- ============================================================

CREATE OR REPLACE FUNCTION process_reward_earnings(p_order_id TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
  DECLARE
    v_order orders;
    v_user_id UUID;
    v_coins_per_shoe INTEGER;
    v_return_window_days INTEGER;
    v_cycle_days INTEGER;
    v_total_coins INTEGER := 0;
    v_items_processed INTEGER := 0;
    v_items_skipped INTEGER := 0;
    v_item RECORD;
    v_cycle_start TIMESTAMPTZ;
    v_cycle_end TIMESTAMPTZ;
    v_now TIMESTAMPTZ := NOW();
    v_delivered_at TIMESTAMPTZ;
    v_account reward_accounts;
    v_new_balance INTEGER;
    v_settings reward_settings;
  BEGIN
    -- Load order
    SELECT * INTO v_order FROM orders WHERE id = p_order_id;
    IF v_order.id IS NULL THEN
      RETURN jsonb_build_object('success', FALSE, 'error', 'Order not found');
    END IF;

    -- Only process delivered orders
    IF v_order.status != 'delivered' THEN
      RETURN jsonb_build_object('success', FALSE, 'error', 'Order is not delivered', 'status', v_order.status);
    END IF;

    v_user_id := v_order.user_id;

    -- Load settings
    SELECT * INTO v_settings FROM reward_settings LIMIT 1;

    IF NOT v_settings.campaign_enabled THEN
      RETURN jsonb_build_object('success', FALSE, 'error', 'Rewards campaign is disabled');
    END IF;

    v_coins_per_shoe := v_settings.coins_per_shoe;
    v_return_window_days := v_settings.return_window_days;
    v_cycle_days := v_settings.cycle_days;

    -- Determine delivery timestamp
    v_delivered_at := COALESCE(v_order.delivered_at, v_order.created_at);
    IF v_delivered_at IS NULL THEN
      v_delivered_at := v_order.created_at;
    END IF;

    -- Check that return window has passed since delivery
    IF v_delivered_at + (v_return_window_days || ' days')::INTERVAL > v_now THEN
      RETURN jsonb_build_object(
        'success', FALSE,
        'error', 'Return window has not passed yet',
        'delivered_at', v_delivered_at,
        'return_window_ends', v_delivered_at + (v_return_window_days || ' days')::INTERVAL
      );
    END IF;

    -- Get or create account
    v_account := get_or_create_reward_account(v_user_id);

    -- Check and manage cycle
    IF v_account.active_cycle_start IS NULL OR v_account.active_cycle_end < v_now THEN
      -- Previous cycle expired or no cycle started yet
      -- Expire old coins first if there was an active cycle
      IF v_account.active_cycle_end IS NOT NULL AND v_account.active_cycle_end < v_now THEN
        IF v_account.current_coin_balance > 0 THEN
          INSERT INTO reward_transactions (user_id, transaction_type, coins, description)
          VALUES (v_user_id, 'expired', -v_account.current_coin_balance,
                  'Coins expired at end of cycle');
        END IF;
        UPDATE reward_accounts
        SET current_coin_balance = 0
        WHERE user_id = v_user_id;
      END IF;

      -- Start new cycle
      v_cycle_start := v_now;
      v_cycle_end := v_now + (v_cycle_days * INTERVAL '1 day');

      UPDATE reward_accounts
      SET active_cycle_start = v_cycle_start,
          active_cycle_end = v_cycle_end,
          updated_at = v_now
      WHERE user_id = v_user_id
      RETURNING * INTO v_account;
    ELSE
      v_cycle_start := v_account.active_cycle_start;
      v_cycle_end := v_account.active_cycle_end;
    END IF;

    -- Process each order item
    FOR v_item IN
      SELECT oi.id, oi.product_id, oi.quantity
      FROM order_items oi
      WHERE oi.order_id = p_order_id
    LOOP
      -- Skip if already processed (idempotency check)
      IF EXISTS (
        SELECT 1 FROM reward_transactions
        WHERE order_item_id = v_item.id AND transaction_type = 'earned'
      ) THEN
        v_items_skipped := v_items_skipped + 1;
        CONTINUE;
      END IF;

      -- Check if eligible shoe
      IF NOT is_eligible_shoe(v_item.product_id) THEN
        v_items_skipped := v_items_skipped + 1;
        CONTINUE;
      END IF;

      -- Award coins: coins_per_shoe * quantity
      v_total_coins := v_coins_per_shoe * v_item.quantity;

      INSERT INTO reward_transactions (
        user_id, order_id, order_item_id, transaction_type, coins, description
      ) VALUES (
        v_user_id, p_order_id, v_item.id, 'earned', v_total_coins,
        'Earned ' || v_total_coins || ' coins from order #' || p_order_id
      );

      v_items_processed := v_items_processed + 1;
    END LOOP;

    -- Update account balance
    IF v_total_coins > 0 THEN
      UPDATE reward_accounts
      SET current_coin_balance = current_coin_balance + v_total_coins,
          total_coins_earned = total_coins_earned + v_total_coins,
          updated_at = v_now
      WHERE user_id = v_user_id
      RETURNING current_coin_balance INTO v_new_balance;
    ELSE
      v_new_balance := v_account.current_coin_balance;
    END IF;

    RETURN jsonb_build_object(
      'success', TRUE,
      'coins_earned', v_total_coins,
      'items_processed', v_items_processed,
      'items_skipped', v_items_skipped,
      'new_balance', v_new_balance,
      'cycle_start', v_cycle_start,
      'cycle_end', v_cycle_end
    );
  END;
$$;