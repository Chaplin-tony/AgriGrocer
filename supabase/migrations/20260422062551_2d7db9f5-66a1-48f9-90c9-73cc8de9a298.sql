
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- Tighten storage select policy: allow individual object read by URL, no broad listing
DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
-- (Public bucket already serves files directly via the public URL without needing a SELECT policy)
