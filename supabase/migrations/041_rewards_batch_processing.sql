-- ============================================================
-- Migration 041: Zarwinto Rewards — batch processing function
-- For scheduled / cron-based reward coin processing
-- ============================================================

-- Process all orders that are delivered and past their return window
-- This can be called by pg_cron or Supabase scheduled functions
CREATE OR REPLACE FUNCTION batch_process_reward_earnings()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
  DECLARE
    v_settings reward_settings;
    v_order RECORD;
    v_result JSONB;
    v_processed INTEGER := 0;
    v_errors INTEGER := 0;
    v_total_coins INTEGER := 0;
  BEGIN
    -- Only run if campaign is enabled
    SELECT * INTO v_settings FROM reward_settings LIMIT 1;
    IF NOT v_settings.campaign_enabled THEN
      RETURN jsonb_build_object('skipped', TRUE, 'reason', 'Campaign disabled');
    END IF;

    -- Find all delivered orders past their return window
    -- that haven't been fully processed yet
    FOR v_order IN
      SELECT o.id, o.user_id
      FROM orders o
      WHERE o.status = 'delivered'
        AND COALESCE(o.delivered_at, o.created_at) + (v_settings.return_window_days || ' days')::INTERVAL <= NOW()
        AND NOT EXISTS (
          -- Check if all eligible items in this order have been processed
          SELECT 1 FROM order_items oi
          WHERE oi.order_id = o.id
            AND NOT EXISTS (
              SELECT 1 FROM reward_transactions rt
              WHERE rt.order_item_id = oi.id AND rt.transaction_type = 'earned'
            )
        )
      LIMIT 100
    LOOP
      BEGIN
        v_result := process_reward_earnings(v_order.id);
        IF (v_result->>'success')::BOOLEAN THEN
          v_processed := v_processed + 1;
          v_total_coins := v_total_coins + COALESCE((v_result->>'coins_earned')::INTEGER, 0);
        ELSE
          v_errors := v_errors + 1;
        END IF;
      EXCEPTION WHEN OTHERS THEN
        v_errors := v_errors + 1;
      END;
    END LOOP;

    -- Expire stale redemptions
    PERFORM expire_stale_redemptions();

    RETURN jsonb_build_object(
      'success', TRUE,
      'orders_processed', v_processed,
      'errors', v_errors,
      'total_coins_awarded', v_total_coins,
      'processed_at', NOW()
    );
  END;
$$;

-- Trigger: auto-reverse coins when order is cancelled or refunded
CREATE OR REPLACE FUNCTION auto_reverse_coins_on_cancel()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
  DECLARE
    v_coins_to_reverse INTEGER;
    v_total_coins INTEGER;
  BEGIN
    -- If order is cancelled
    IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
      SELECT COALESCE(SUM(-coins), 0) INTO v_coins_to_reverse
      FROM reward_transactions
      WHERE order_id = NEW.id AND transaction_type = 'earned';

      IF v_coins_to_reverse > 0 THEN
        INSERT INTO reward_transactions (user_id, order_id, transaction_type, coins, description)
        VALUES (NEW.user_id, NEW.id, 'reversed', -v_coins_to_reverse,
                'Reversed coins due to order cancellation');

        UPDATE reward_accounts
        SET current_coin_balance = GREATEST(0, current_coin_balance - v_coins_to_reverse)
        WHERE user_id = NEW.user_id;

        -- Restore any reward redemptions linked to this order
        PERFORM restore_reward_on_cancel(NEW.id);
      END IF;
    END IF;

    -- If payment status changed to refunded
    IF NEW.payment_status = 'refunded' AND OLD.payment_status != 'refunded' THEN
      IF NOT EXISTS (
        SELECT 1 FROM reward_transactions
        WHERE order_id = NEW.id AND transaction_type = 'reversed'
      ) THEN
        SELECT COALESCE(SUM(-coins), 0) INTO v_coins_to_reverse
        FROM reward_transactions
        WHERE order_id = NEW.id AND transaction_type = 'earned';

        IF v_coins_to_reverse > 0 THEN
          INSERT INTO reward_transactions (user_id, order_id, transaction_type, coins, description)
          VALUES (NEW.user_id, NEW.id, 'reversed', -v_coins_to_reverse,
                  'Reversed coins due to payment refund');

          UPDATE reward_accounts
          SET current_coin_balance = GREATEST(0, current_coin_balance - v_coins_to_reverse)
          WHERE user_id = NEW.user_id;
        END IF;
      END IF;
    END IF;

    RETURN NEW;
  END;
$$;

DROP TRIGGER IF EXISTS on_order_cancel_reverse_coins ON orders;
CREATE TRIGGER on_order_cancel_reverse_coins
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION auto_reverse_coins_on_cancel();

-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the batch processing to run every hour
-- (Only if not already scheduled — this is idempotent)
DO $$
  BEGIN
    IF NOT EXISTS (
      SELECT 1 FROM cron.job WHERE jobname = 'zarwinto-rewards-process'
    ) THEN
      PERFORM cron.schedule(
        'zarwinto-rewards-process',
        '0 * * * *',
        'SELECT batch_process_reward_earnings()'
      );
    END IF;
  END;
$$;