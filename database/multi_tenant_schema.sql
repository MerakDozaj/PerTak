-- Ortak şema (public): tenant ve kullanıcı ilişkileri
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sector_code TEXT NOT NULL CHECK (sector_code IN ('OTOPARK', 'MARKET', 'KUYUMCU', 'BAKKAL')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  google_sub TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tenant_members (
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('TENANT_ADMIN', 'STAFF')),
  PRIMARY KEY (tenant_id, user_id)
);

-- OTOPARK sektörüne ait örnek tablo (tenant bazlı tek tablo yaklaşımı)
CREATE TABLE IF NOT EXISTS public.parking_vehicle_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  plate VARCHAR(16) NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('CAR', 'MOTORCYCLE', 'TRUCK')),
  entry_at TIMESTAMPTZ NOT NULL,
  exit_at TIMESTAMPTZ,
  base_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  hourly_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_fee NUMERIC(10,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_parking_logs_tenant_active
  ON public.parking_vehicle_logs(tenant_id, exit_at);

-- Ücreti SQL tarafında hesaplamak için helper view
CREATE OR REPLACE VIEW public.v_parking_fee_preview AS
SELECT
  id,
  tenant_id,
  plate,
  vehicle_type,
  entry_at,
  exit_at,
  base_fee,
  hourly_fee,
  CASE
    WHEN exit_at IS NULL THEN NULL
    ELSE base_fee + (CEIL(EXTRACT(EPOCH FROM (exit_at - entry_at)) / 3600.0) * hourly_fee)
  END AS computed_total_fee
FROM public.parking_vehicle_logs;

-- Ortak modüller
CREATE TABLE IF NOT EXISTS public.accounting_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
  amount NUMERIC(12,2) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.personnel_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  monthly_salary NUMERIC(12,2) NOT NULL,
  advance_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  worked_hours NUMERIC(8,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  sector_code TEXT NOT NULL CHECK (sector_code IN ('OTOPARK', 'MARKET', 'KUYUMCU', 'BAKKAL')),
  item_name TEXT NOT NULL,
  barcode TEXT,
  quantity NUMERIC(12,3) NOT NULL DEFAULT 0,
  unit TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
