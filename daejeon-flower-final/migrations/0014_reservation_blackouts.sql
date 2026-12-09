CREATE TABLE IF NOT EXISTS reservation_blackouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('PICKUP','DELIVERY','BOTH')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL CHECK (end_time > start_time),
  reason TEXT NOT NULL DEFAULT '',
  UNIQUE (date_key, mode, start_time, end_time)
);
CREATE INDEX IF NOT EXISTS reservation_blackouts_date ON reservation_blackouts(date_key);
CREATE TRIGGER IF NOT EXISTS block_scheduled_checkout
BEFORE INSERT ON orders
WHEN NEW.status = 'PENDING_PAYMENT' AND NEW.fulfillment_at IS NOT NULL AND EXISTS (
  SELECT 1 FROM reservation_blackouts b
  WHERE b.date_key = substr(NEW.fulfillment_at, 1, 10)
    AND b.mode IN (NEW.fulfillment_type, 'BOTH')
    AND substr(NEW.fulfillment_at, 12, 5) >= b.start_time
    AND substr(NEW.fulfillment_at, 12, 5) < b.end_time
)
BEGIN
  SELECT RAISE(ABORT, 'RESERVATION_SLOT_CLOSED');
END;
