-- ============================================================================
-- Label game order yang benar untuk keranjang campuran.
--
-- Sebelumnya game order selalu diambil dari item pertama di keranjang, jadi
-- keranjang 18 layanan Endfield + 1 layanan WuWa tercatat sebagai Wuthering Waves.
-- Sekarang game order = game dengan item terbanyak (seri: yang muncul lebih dulu).
--
-- Signature fungsi tidak berubah, jadi aman dijalankan kapan saja dan checkout
-- lama tetap jalan. Bagian 2 memperbaiki order lama yang sudah tercatat salah.
-- ============================================================================

-- 1. place_joki_order: sama persis dengan versi live, kecuali cara menentukan game
create or replace function public.place_joki_order(
  p_customer_name text,
  p_user_email text,
  p_game_uid text,
  p_game_server text,
  p_login_method text,
  p_safe_play_hours text,
  p_notes text,
  p_payment_method text,
  p_coupon_code text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
DECLARE
  v_auth_uid uuid := (SELECT auth.uid());
  v_order_user_id uuid := NULL;
  v_verified_email text := (SELECT private.current_verified_email());
  v_final_email text := v_verified_email;
  v_clean_uid text := coalesce(nullif(left(trim(coalesce(p_game_uid, '')), 40), ''), 'Koordinasi WA');
  v_raw_wa text := regexp_replace(coalesce(p_items->0->>'customerWhatsapp', ''), '[^0-9]', '', 'g');
  v_customer_wa text := nullif(left(
    CASE
      WHEN v_raw_wa LIKE '0%' THEN '62' || substr(v_raw_wa, 2)
      ELSE v_raw_wa
    END,
    24
  ), '');
  v_pending_count int := 0;
  v_anon_burst_short int := 0;
  v_anon_burst_window int := 0;
  v_settings public.store_settings%rowtype;
  v_item jsonb;
  v_service public.services%rowtype;
  v_banner public.banners%rowtype;
  v_banner_id bigint;
  v_service_id bigint;
  v_variant_id text;
  v_qty int;
  v_unit_price bigint;
  v_variant_obj jsonb;
  v_line_name text;
  v_slot_requested int := 0;
  v_slot_map jsonb := '{}'::jsonb;
  v_verified_items jsonb := '[]'::jsonb;
  v_summary_parts text[] := array[]::text[];
  v_primary_game text := NULL;
  v_game_mode text;
  v_subtotal bigint := 0;
  v_raw_promo bigint := 0;
  v_promo_discount bigint := 0;
  v_coupon_discount bigint := 0;
  v_discount bigint := 0;
  v_after_discount bigint := 0;
  v_coupon public.coupons%rowtype;
  v_clean_coupon text := nullif(upper(trim(coalesce(p_coupon_code, ''))), '');
  v_pay_label text := left(trim(coalesce(p_payment_method, 'QRIS')), 40);
  v_payment_fee bigint := 0;
  v_total bigint := 0;
  v_invoice text;
  v_created timestamptz := now();
  v_active_worker_count int := 0;
  v_solo_worker_id bigint := NULL;
  v_solo_worker public.joki_workers%rowtype;
  v_assigned_worker_id bigint := NULL;
  v_assigned_worker_name text := NULL;
  v_assigned_worker_comm bigint := NULL;
BEGIN
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang belanja kosong.';
  END IF;

  IF jsonb_array_length(p_items) > 100 THEN
    RAISE EXCEPTION 'Maksimal 100 layanan dalam satu transaksi.';
  END IF;

  IF length(trim(coalesce(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Nama pemesan tidak valid.';
  END IF;

  IF v_customer_wa IS NOT NULL AND (length(v_customer_wa) < 9 OR length(v_customer_wa) > 16) THEN
    RAISE EXCEPTION 'Format nomor WhatsApp tidak valid.';
  END IF;

  IF v_clean_coupon IS NOT NULL AND (v_auth_uid IS NULL OR v_verified_email IS NULL) THEN
    RAISE EXCEPTION 'Silakan masuk ke akun Anda terlebih dahulu untuk menggunakan kupon diskon.';
  END IF;

  IF v_auth_uid IS NOT NULL THEN
    BEGIN
      INSERT INTO public.profiles (id, username, email, role)
      VALUES (
        v_auth_uid,
        left(trim(p_customer_name), 80),
        coalesce(v_verified_email, v_auth_uid::text || '@noemail.local'),
        CASE
          WHEN v_verified_email IS NOT NULL AND EXISTS (
            SELECT 1 FROM private.admin_emails ae WHERE lower(ae.email) = v_verified_email
          ) THEN 'Admin'
          ELSE 'User'
        END
      )
      ON CONFLICT (id) DO NOTHING;
    EXCEPTION WHEN unique_violation THEN
      NULL;
    END;

    IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = v_auth_uid) THEN
      v_order_user_id := v_auth_uid;
    END IF;
  END IF;

  -- Global guest burst cap: applies to ALL unauthenticated checkouts regardless of WA/UID payload
  IF v_auth_uid IS NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('joki_order_anon_global'));

    SELECT
      count(*) FILTER (WHERE o.created_at > now() - interval '3 minutes'),
      count(*) FILTER (WHERE o.created_at > now() - interval '30 minutes')
    INTO v_anon_burst_short, v_anon_burst_window
    FROM public.orders o
    WHERE o.status = 'WaitingPayment'
      AND o.user_id IS NULL
      AND o.user_email IS NULL;

    IF v_anon_burst_short >= 5 OR v_anon_burst_window >= 15 THEN
      RAISE EXCEPTION 'Antrian pesanan tamu sedang padat. Silakan masuk dengan akun Google atau coba kembali beberapa menit lagi.';
    END IF;
  END IF;

  -- Per-actor pending order cap
  PERFORM pg_advisory_xact_lock(
    hashtext('joki_order_actor:' || coalesce(v_verified_email, v_auth_uid::text, v_customer_wa, lower(v_clean_uid)))
  );

  IF v_auth_uid IS NOT NULL OR v_verified_email IS NOT NULL OR v_customer_wa IS NOT NULL OR lower(v_clean_uid) NOT IN ('koordinasi wa', '-') THEN
    SELECT count(*) INTO v_pending_count
    FROM public.orders o
    WHERE o.status = 'WaitingPayment'
      AND o.created_at > now() - interval '2 hours'
      AND (
        (v_auth_uid IS NOT NULL AND o.user_id = v_auth_uid)
        OR (lower(v_clean_uid) NOT IN ('koordinasi wa', '-') AND o.game_uid = v_clean_uid)
        OR (v_customer_wa IS NOT NULL AND o.customer_whatsapp = v_customer_wa)
        OR (v_verified_email IS NOT NULL AND lower(o.user_email) = v_verified_email)
      );

    IF v_pending_count >= 3 THEN
      RAISE EXCEPTION 'Masih ada % pesanan menunggu pembayaran pada akun Anda. Silakan konfirmasi pesanan sebelumnya di WhatsApp terlebih dahulu.', v_pending_count;
    END IF;
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
  IF FOUND AND v_settings.maintenance_mode THEN
    RAISE EXCEPTION 'Toko sedang dalam mode maintenance sementara.';
  END IF;

  -- Lock referenced services in deterministic ID order to avoid concurrent race/deadlock
  PERFORM s.id
  FROM public.services s
  WHERE s.id IN (
    SELECT DISTINCT coalesce((elem->>'productId')::bigint, (elem->>'id')::bigint)
    FROM jsonb_array_elements(p_items) elem
    WHERE coalesce(elem->>'bannerId', '') = ''
      AND coalesce(elem->>'productId', elem->>'id') ~ '^\d+$'
    UNION
    SELECT DISTINCT b.product_id
    FROM public.banners b
    WHERE b.product_id IS NOT NULL
      AND b.id IN (
        SELECT DISTINCT (elem->>'bannerId')::bigint
        FROM jsonb_array_elements(p_items) elem
        WHERE coalesce(elem->>'bannerId', '') ~ '^\d+$'
      )
  )
  ORDER BY s.id ASC
  FOR UPDATE;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := greatest(1, least(10000, coalesce((v_item->>'qty')::int, 1)));
    v_variant_id := nullif(trim(coalesce(v_item->>'variantId', '')), '');
    v_banner_id := CASE
      WHEN coalesce(v_item->>'bannerId', '') ~ '^\d+$' THEN (v_item->>'bannerId')::bigint
      ELSE NULL
    END;
    v_service_id := NULL;

    IF v_banner_id IS NOT NULL THEN
      SELECT * INTO v_banner
      FROM public.banners
      WHERE id = v_banner_id AND is_active = true;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'Promo banner tidak ditemukan atau sudah berakhir.';
      END IF;

      IF v_banner.product_id IS NOT NULL THEN
        v_service_id := v_banner.product_id;
      ELSE
        IF coalesce(v_banner.price, 0) <= 0 THEN
          RAISE EXCEPTION 'Banner "%" tidak tersedia untuk dipesan langsung.', v_banner.name;
        END IF;

        v_game_mode := coalesce(v_settings.game_availability->>v_banner.game, 'active');
        IF v_game_mode <> 'active' THEN
          RAISE EXCEPTION 'Layanan untuk game % sedang ditutup sementara.', v_banner.game;
        END IF;

        v_unit_price := v_banner.price;
        v_line_name := v_banner.name;
        v_qty := greatest(1, v_qty);

        v_subtotal := v_subtotal + (v_unit_price * v_qty);
        v_verified_items := v_verified_items || jsonb_build_array(
          jsonb_build_object(
            'banner_id', v_banner.id,
            'name', v_line_name,
            'game', v_banner.game,
            'qty', v_qty,
            'price', v_unit_price
          )
        );
        v_summary_parts := array_append(
          v_summary_parts,
          CASE WHEN v_qty > 1 THEN v_line_name || ' (x' || v_qty || ')' ELSE v_line_name END
        );
        CONTINUE;
      END IF;
    END IF;

    IF v_service_id IS NULL THEN
      v_service_id := coalesce((v_item->>'productId')::bigint, (v_item->>'id')::bigint);
    END IF;

    SELECT * INTO v_service
    FROM public.services
    WHERE id = v_service_id AND is_active = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Layanan tidak ditemukan atau sedang dinonaktifkan.';
    END IF;

    IF coalesce(v_service.availability_mode, 'active') <> 'active' THEN
      RAISE EXCEPTION 'Layanan "%" sedang ditutup sementara.', v_service.name;
    END IF;

    v_game_mode := coalesce(v_settings.game_availability->>v_service.game, 'active');
    IF v_game_mode <> 'active' THEN
      RAISE EXCEPTION 'Layanan untuk game % sedang ditutup sementara.', v_service.game;
    END IF;

    IF v_service.pricing_mode IN ('variants', 'per_unit') AND jsonb_array_length(v_service.variants) > 0 THEN
      v_variant_obj := NULL;
      IF v_variant_id IS NOT NULL THEN
        SELECT elem INTO v_variant_obj
        FROM jsonb_array_elements(v_service.variants) elem
        WHERE elem->>'id' = v_variant_id
        LIMIT 1;
        IF v_variant_obj IS NULL THEN
          RAISE EXCEPTION 'Varian layanan tidak ditemukan atau sudah berubah. Silakan muat ulang halaman.';
        END IF;
      ELSE
        SELECT elem INTO v_variant_obj
        FROM jsonb_array_elements(v_service.variants) elem
        WHERE coalesce(v_item->>'name', '') ILIKE '%' || (elem->>'label') || '%'
        LIMIT 1;
        IF v_variant_obj IS NULL THEN
          v_variant_obj := v_service.variants->0;
        END IF;
      END IF;

      IF v_service.pricing_mode = 'per_unit' THEN
        v_qty := greatest(coalesce(v_service.min_qty, 1), v_qty);
      END IF;

      v_unit_price := greatest(0, coalesce((v_variant_obj->>'price')::bigint, v_service.price));
      v_line_name := v_service.name || ' — ' || coalesce(v_variant_obj->>'label', 'Paket');
    ELSE
      v_unit_price := v_service.price;
      v_line_name := v_service.name;
      v_qty := greatest(1, v_qty);
    END IF;

    IF v_service.has_slot THEN
      v_slot_requested := coalesce((v_slot_map->>v_service.id::text)::int, 0) + v_qty;
      IF v_service.slot_stock <= 0 OR v_slot_requested > v_service.slot_stock THEN
        RAISE EXCEPTION 'Sisa slot untuk layanan "%" hanya % slot.', v_service.name, greatest(0, v_service.slot_stock);
      END IF;
      v_slot_map := jsonb_set(v_slot_map, array[v_service.id::text], to_jsonb(v_slot_requested));
    END IF;

    v_subtotal := v_subtotal + (v_unit_price * v_qty);
    v_verified_items := v_verified_items || jsonb_build_array(
      jsonb_build_object(
        'service_id', v_service.id,
        'name', v_line_name,
        'game', v_service.game,
        'qty', v_qty,
        'price', v_unit_price
      )
    );
    v_summary_parts := array_append(
      v_summary_parts,
      CASE WHEN v_qty > 1 THEN v_line_name || ' (x' || v_qty || ')' ELSE v_line_name END
    );
  END LOOP;

  -- Game order = game dengan item terbanyak (seri: yang muncul lebih dulu).
  -- Sebelumnya selalu game item pertama, jadi keranjang 18 Endfield + 1 WuWa
  -- tercatat sebagai Wuthering Waves.
  SELECT x.game INTO v_primary_game
  FROM (
    SELECT e.value->>'game' AS game, count(*) AS n, min(e.ordinality) AS first_pos
    FROM jsonb_array_elements(v_verified_items) WITH ORDINALITY AS e(value, ordinality)
    WHERE coalesce(e.value->>'game', '') <> ''
    GROUP BY e.value->>'game'
  ) x
  ORDER BY x.n DESC, x.first_pos ASC
  LIMIT 1;

  IF v_primary_game IS NULL THEN
    RAISE EXCEPTION 'Game untuk pesanan ini tidak dapat ditentukan.';
  END IF;

  -- Only apply flat store promo discount when subtotal strictly exceeds promo discount (prevents Rp 0 orders)
  v_raw_promo := greatest(0, coalesce(v_settings.promo_discount, 0));
  IF v_raw_promo > 0 AND v_subtotal > v_raw_promo THEN
    v_promo_discount := v_raw_promo;
  ELSE
    v_promo_discount := 0;
  END IF;

  IF v_clean_coupon IS NOT NULL THEN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE upper(code) = v_clean_coupon
    FOR UPDATE;

    IF NOT FOUND OR NOT v_coupon.is_active THEN
      RAISE EXCEPTION 'Kode kupon % tidak ditemukan atau sudah tidak aktif.', v_clean_coupon;
    END IF;
    IF v_coupon.expires_at < current_date THEN
      RAISE EXCEPTION 'Kode kupon % sudah kedaluwarsa.', v_clean_coupon;
    END IF;
    IF v_coupon.quota > 0 AND v_coupon.used_count >= v_coupon.quota THEN
      RAISE EXCEPTION 'Kuota klaim kupon % sudah habis.', v_clean_coupon;
    END IF;
    IF v_subtotal < v_coupon.min_subtotal THEN
      RAISE EXCEPTION 'Minimal belanja untuk kupon % belum terpenuhi.', v_clean_coupon;
    END IF;

    IF EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE lower(o.user_email) = v_verified_email
        AND upper(coalesce(o.coupon_code, '')) = upper(v_coupon.code)
        AND o.status <> 'Cancelled'
    ) THEN
      RAISE EXCEPTION 'Kupon % sudah pernah digunakan pada akun Anda.', v_coupon.code;
    END IF;

    IF v_coupon.discount_type = 'percent' THEN
      v_coupon_discount := round((v_subtotal::numeric * v_coupon.discount_value::numeric) / 100.0)::bigint;
      IF v_coupon.max_discount IS NOT NULL AND v_coupon.max_discount > 0 THEN
        v_coupon_discount := least(v_coupon_discount, v_coupon.max_discount);
      END IF;
    ELSE
      v_coupon_discount := v_coupon.discount_value;
    END IF;

    UPDATE public.coupons
      SET used_count = used_count + 1
      WHERE code = v_coupon.code;
    v_clean_coupon := v_coupon.code;
  END IF;

  v_discount := least(v_subtotal, greatest(0, v_promo_discount + v_coupon_discount));
  v_after_discount := greatest(0, v_subtotal - v_discount);
  v_payment_fee := 0;
  v_total := v_after_discount;

  SELECT count(*), min(id) INTO v_active_worker_count, v_solo_worker_id
  FROM public.joki_workers
  WHERE is_active = true;

  IF v_active_worker_count = 1 AND v_solo_worker_id IS NOT NULL THEN
    SELECT * INTO v_solo_worker FROM public.joki_workers WHERE id = v_solo_worker_id;
    v_assigned_worker_id := v_solo_worker.id;
    v_assigned_worker_name := v_solo_worker.name;
    v_assigned_worker_comm := round((v_total::numeric * coalesce(v_solo_worker.commission_rate, 0)::numeric) / 100.0)::bigint;
  END IF;

  LOOP
    v_invoice := 'JOK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.orders WHERE invoice_code = v_invoice);
  END LOOP;

  INSERT INTO public.orders (
    invoice_code,
    user_id,
    customer_name,
    user_email,
    customer_whatsapp,
    game_uid,
    game_server,
    game,
    item_summary,
    items,
    login_method,
    safe_play_hours,
    notes,
    subtotal,
    discount_amount,
    coupon_code,
    payment_method,
    payment_fee,
    amount,
    status,
    worker_id,
    worker_name,
    worker_commission,
    progress_note,
    deadline,
    created_at,
    updated_at
  ) VALUES (
    v_invoice,
    v_order_user_id,
    left(trim(p_customer_name), 100),
    v_final_email,
    v_customer_wa,
    v_clean_uid,
    left(trim(coalesce(p_game_server, 'Via WA')), 40),
    v_primary_game,
    array_to_string(v_summary_parts, ', '),
    v_verified_items,
    left(trim(coalesce(p_login_method, 'Koordinasi WA')), 60),
    left(trim(coalesce(p_safe_play_hours, 'Sesuai Chat WA')), 80),
    nullif(left(trim(coalesce(p_notes, '')), 1000), ''),
    v_subtotal,
    v_discount,
    v_clean_coupon,
    v_pay_label,
    v_payment_fee,
    v_total,
    'WaitingPayment',
    v_assigned_worker_id,
    v_assigned_worker_name,
    v_assigned_worker_comm,
    'Pesanan diterima, menunggu konfirmasi pembayaran & koordinasi akun di WhatsApp.',
    'Sesuai estimasi layanan',
    v_created,
    v_created
  );

  RETURN jsonb_build_object(
    'invoice_code', v_invoice,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'payment_fee', v_payment_fee,
    'amount', v_total,
    'coupon_code', v_clean_coupon,
    'item_summary', array_to_string(v_summary_parts, ', '),
    'items', v_verified_items,
    'game', v_primary_game,
    'worker_id', v_assigned_worker_id,
    'worker_name', v_assigned_worker_name,
    'worker_commission', v_assigned_worker_comm,
    'created_at', v_created
  );
END;
$function$;

revoke all on function public.place_joki_order(
  text, text, text, text, text, text, text, text, text, jsonb
) from public;
grant execute on function public.place_joki_order(
  text, text, text, text, text, text, text, text, text, jsonb
) to anon, authenticated;

-- 2. Perbaiki game order lama yang tercatat dari item pertama
update public.orders o
set game = fix.game,
    updated_at = now()
from (
  select o2.id, x.game
  from public.orders o2
  cross join lateral (
    select e.value->>'game' as game, count(*) as n, min(e.ordinality) as first_pos
    from jsonb_array_elements(o2.items) with ordinality as e(value, ordinality)
    where coalesce(e.value->>'game', '') <> ''
    group by e.value->>'game'
    order by count(*) desc, min(e.ordinality) asc
    limit 1
  ) x
) fix
where fix.id = o.id
  and fix.game is distinct from o.game;
