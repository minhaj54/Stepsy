-- ============================================================
-- Migration 039: Zarwinto Rewards — order delivery tracking
-- Adds delivered_at timestamp and DB webhook support
-- ============================================================

-- Add delivered_at column to orders for accurate reward timing
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;

-- Create index for efficient lookup of delivered orders
CREATE INDEX IF NOT EXISTS idx_orders_delivered_at ON orders(delivered_at) WHERE delivered_at IS NOT NULL;

-- Function to auto-set delivered_at when status changes to 'delivered'
CREATE OR REPLACE FUNCTION set_delivered_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
  BEGIN
    IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
      NEW.delivered_at := NOW();
    END IF;
    RETURN NEW;
  END;
$$;

DROP TRIGGER IF EXISTS on_order_status_delivered ON orders;
CREATE TRIGGER on_order_status_delivered
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_delivered_at();