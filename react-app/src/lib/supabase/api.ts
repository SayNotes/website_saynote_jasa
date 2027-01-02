import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AuthUser,
  BannerSlide,
  CouponData,
  GameAvailabilityMode,
  JokiWorker,
  ManagedProduct,
  OrderStatus,
  StoreConfigState,
  StoreOrder,
} from "@/store/ReduxProvider";
import { defaultGameAvailability } from "@/store/ReduxProvider";
import type { GameTitle, ProductPricingMode, ProductVariant } from "@/data/products";
import { resolveOrderNote } from "@/lib/orderNotes";

const LOCAL_UID_PREFS_KEY = "saynote_uid_prefs_v1";

/**
 * Minta server membuat ulang halaman toko sekarang juga setelah admin
 * menyimpan layanan, banner, atau pengaturan, supaya pembeli tidak perlu
 * menunggu cache 60 detik. Gagal pun tidak apa-apa: cache tetap kedaluwarsa
 * sendiri dalam 60 detik.
 */
export function requestStorefrontRevalidate(): void {
  if (typeof window === "undefined") return;
  fetch("/api/revalidate-storefront", {
    method: "POST",
    credentials: "same-origin",
    keepalive: true,
  }).catch(() => {});
}

interface LocalUidPrefs {
  favoriteGame?: string;
  savedWhatsapp?: string;
}

export function readLocalUidPrefs(): LocalUidPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_UID_PREFS_KEY);
    return raw ? (JSON.parse(raw) as LocalUidPrefs) : {};
  } catch {
    return {};
  }
}

export function saveLocalUidPrefs(prefs: LocalUidPrefs) {
  if (typeof window === "undefined") return;
  try {
    const prev = readLocalUidPrefs();
    localStorage.setItem(
      LOCAL_UID_PREFS_KEY,
      JSON.stringify({ ...prev, ...prefs })
    );
  } catch {
    // ignore storage quota
  }
}

function formatOrderTimestamp(iso?: string | null): string {
  if (!iso) return "Baru saja";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

const DB_TO_UI_WORKER_STATUS: Record<string, JokiWorker["status"]> = {
  Available: "Tersedia",
  Busy: "Sibuk",
  Off: "Libur",
  Tersedia: "Tersedia",
  Sibuk: "Sibuk",
  Libur: "Libur",
};

const UI_TO_DB_WORKER_STATUS: Record<JokiWorker["status"], string> = {
  Tersedia: "Available",
  Sibuk: "Busy",
  Libur: "Off",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapServiceRow(row: any): ManagedProduct {
  const mode: GameAvailabilityMode =
    row.availability_mode === "unavailable"
      ? "unavailable"
      : row.availability_mode === "hidden" || row.is_active === false
      ? "hidden"
      : "active";
  return {
    id: Number(row.id),
    name: String(row.name || ""),
    game: (row.game || "Wuthering Waves") as GameTitle,
    category: String(row.category || "Rawat Akun"),
    pricingMode: (row.pricing_mode || "fixed") as ProductPricingMode,
    allowMultiSelect: Boolean(row.allow_multi_select),
    unitLabel: row.unit_label || undefined,
    minQty: Number(row.min_qty) || 1,
    price: Number(row.price) || 0,
    hasEstimatedTime:
      typeof row.has_estimated_time === "boolean" ? row.has_estimated_time : true,
    estimatedTime: String(row.estimated_time || ""),
    image: String(row.image_url || "/images/image.png"),
    popular: Boolean(row.is_popular),
    hasSlot: Boolean(row.has_slot),
    stock: Number(row.slot_stock) || 0,
    active: mode !== "hidden",
    availabilityMode: mode,
    hasDetail: Boolean(row.has_detail),
    detailInfo: row.detail_info || undefined,
    variants: Array.isArray(row.variants)
      ? (row.variants as ProductVariant[])
      : [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapBannerRow(row: any): BannerSlide {
  return {
    id: Number(row.id),
    // 0 = slide event/info tanpa produk tertaut
    productId: Number(row.product_id) || 0,
    name: String(row.name || ""),
    subtitle: String(row.subtitle || ""),
    game: (row.game || "Wuthering Waves") as GameTitle,
    price: Number(row.price) || 0,
    productImage: String(row.product_image || "/images/banner-wuwa.jpg"),
    bannerImage: row.banner_image || row.product_image || "/images/banner-wuwa.jpg",
    tag: String(row.tag || row.game || ""),
    accentGlow: String(row.accent_glow || ""),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapCouponRow(row: any): CouponData {
  return {
    code: String(row.code || "").toUpperCase(),
    title: String(row.title || ""),
    description: String(row.description || ""),
    type: row.discount_type === "percent" ? "percent" : "fixed",
    value: Number(row.discount_value) || 0,
    maxDiscount:
      row.max_discount !== null && row.max_discount !== undefined
        ? Number(row.max_discount)
        : undefined,
    minSubtotal: Number(row.min_subtotal) || 0,
    badge: String(row.badge || ""),
    quota: Number(row.quota) || 0,
    usedCount: Number(row.used_count) || 0,
    expiresAt: String(row.expires_at || "2027-12-31"),
    active: Boolean(row.is_active),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapWorkerRow(row: any): JokiWorker {
  return {
    id: Number(row.id),
    name: String(row.name || ""),
    handle: String(row.handle || ""),
    games: Array.isArray(row.games) ? (row.games as GameTitle[]) : [],
    commissionRate:
      row.commission_rate !== null && row.commission_rate !== undefined
        ? Number(row.commission_rate)
        : 0,
    maxSlots: Number(row.max_slots) || 5,
    status: DB_TO_UI_WORKER_STATUS[String(row.status)] || "Tersedia",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapSettingsRow(row: any): StoreConfigState {
  const rawAvail =
    row?.game_availability && typeof row.game_availability === "object"
      ? row.game_availability
      : {};
  return {
    storeName: String(row?.store_name || "SAYNOTE JOKI"),
    waNumber: String(row?.wa_number || "628986025862"),
    facebookUrl: String(row?.facebook_url || "https://www.facebook.com"),
    promoDiscount: Number(row?.promo_discount ?? 0),
    announcement: String(row?.announcement ?? ""),
    maintenanceMode: Boolean(row?.maintenance_mode),
    defaultWorkerCommission: Number(row?.default_worker_commission ?? 0),
    gameAvailability: {
      ...defaultGameAvailability,
      ...(rawAvail as Partial<Record<GameTitle, GameAvailabilityMode>>),
    },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapOrderRow(row: any): StoreOrder {
  const rawProofs = Array.isArray(row.proof_images) ? row.proof_images : [];
  const rawItems = Array.isArray(row.items) ? row.items : undefined;
  return {
    id: String(row.invoice_code || row.id),
    customer: String(row.customer_name || row.customer_masked || "Pelanggan"),
    uid: String(row.game_uid || "-"),
    server: String(row.game_server || "Asia"),
    game: String(row.game || "Wuthering Waves"),
    item: String(row.item_summary || ""),
    itemsDetail: rawItems,
    subTotal: Number(row.subtotal ?? row.amount ?? 0),
    discount: Number(row.discount_amount ?? 0),
    couponCode: row.coupon_code || undefined,
    paymentMethod: row.payment_method || undefined,
    paymentFee: Number(row.payment_fee ?? 0),
    amount: Number(row.amount ?? 0),
    status: (row.status || "WaitingPayment") as OrderStatus,
    date: formatOrderTimestamp(row.created_at),
    userEmail: row.user_email || undefined,
    customerWhatsapp: row.customer_whatsapp || undefined,
    loginMethod: row.login_method || undefined,
    safePlayHours: row.safe_play_hours || undefined,
    requestNotes: row.notes || undefined,
    workerId:
      row.worker_id !== null && row.worker_id !== undefined
        ? Number(row.worker_id)
        : undefined,
    workerName: row.worker_name || undefined,
    workerCommission:
      row.worker_commission !== null && row.worker_commission !== undefined
        ? Number(row.worker_commission)
        : undefined,
    progressNote: resolveOrderNote(
      (row.status || "WaitingPayment") as OrderStatus,
      row.progress_note
    ),
    deadline: row.deadline || undefined,
    proofImages: rawProofs.map(String),
  };
}

/**
 * Parallel bootstrap of all public storefront data (1 roundtrip via Promise.all)
 */
export async function fetchStorefrontBootstrap() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const [settingsRes, servicesRes, bannersRes, recentOrdersRes] =
    await Promise.all([
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase.rpc("get_recent_public_orders", { p_limit: 25 }),
    ]);

  return {
    config: settingsRes.data ? mapSettingsRow(settingsRes.data) : undefined,
    products:
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map(mapServiceRow)
        : undefined,
    banners:
      bannersRes.data && bannersRes.data.length > 0
        ? bannersRes.data.map(mapBannerRow)
        : undefined,
    orders: recentOrdersRes.data
      ? recentOrdersRes.data.map(mapOrderRow)
      : undefined,
  };
}

async function fetchAllOrdersPaginated(
  supabase: NonNullable<ReturnType<typeof getSupabaseBrowserClient>>
) {
  const pageSize = 1000;
  const all: unknown[] = [];
  for (let from = 0; from < 20000; from += pageSize) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) return { data: all.length ? all : null, error };
    all.push(...(data || []));
    if (!data || data.length < pageSize) break;
  }
  return { data: all, error: null };
}

/**
 * Fetch full operational data for Admin Dashboard (orders, workers & secret coupons)
 */
export async function fetchAdminBootstrap() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const [ordersRes, workersRes, couponsRes, servicesRes] = await Promise.all([
    fetchAllOrdersPaginated(supabase),
    supabase
      .from("joki_workers")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: true }),
    supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  return {
    orders: ordersRes.data ? ordersRes.data.map(mapOrderRow) : undefined,
    workers: workersRes.data ? workersRes.data.map(mapWorkerRow) : undefined,
    coupons: couponsRes.data ? couponsRes.data.map(mapCouponRow) : undefined,
    products:
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map(mapServiceRow)
        : undefined,
  };
}

/**
 * Snapshot lengkap untuk dashboard admin. Berbeda dengan fetchAdminBootstrap,
 * fungsi ini MELEMPAR error bila query utama gagal, supaya dashboard bisa
 * menampilkan status "gagal sinkron" alih-alih diam-diam memakai data lama.
 */
export async function fetchDashboardSnapshot() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Koneksi database belum terkonfigurasi.");

  const [ordersRes, workersRes, couponsRes, servicesRes, bannersRes, settingsRes] =
    await Promise.all([
      fetchAllOrdersPaginated(supabase),
      supabase
        .from("joki_workers")
        .select("*")
        .eq("is_active", true)
        .order("id", { ascending: true }),
      supabase.from("coupons").select("*").order("created_at", { ascending: false }),
      supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

  const firstError =
    ordersRes.error ||
    workersRes.error ||
    couponsRes.error ||
    servicesRes.error ||
    bannersRes.error;
  if (firstError) throw new Error(firstError.message);

  return {
    orders: (ordersRes.data || []).map(mapOrderRow),
    workers: (workersRes.data || []).map(mapWorkerRow),
    coupons: (couponsRes.data || []).map(mapCouponRow),
    products:
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map(mapServiceRow)
        : undefined,
    banners:
      bannersRes.data && bannersRes.data.length > 0
        ? bannersRes.data.map(mapBannerRow)
        : undefined,
    config: settingsRes.data ? mapSettingsRow(settingsRes.data) : undefined,
  };
}

export async function validateCouponCodeDb(
  code: string,
  subTotal: number
): Promise<CouponData> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Koneksi database belum terkonfigurasi.");
  }

  const { data, error } = await supabase.rpc("validate_joki_coupon", {
    p_code: code.trim().toUpperCase(),
    p_subtotal: Math.max(0, Math.round(subTotal)),
  });

  if (error || !data) {
    throw new Error(error?.message || "Kode kupon tidak valid.");
  }

  const raw = data as Record<string, unknown>;
  return {
    code: String(raw.code || code.trim().toUpperCase()),
    title: String(raw.title || "Kupon Diskon"),
    description: String(raw.description || ""),
    type: raw.type === "percent" ? "percent" : "fixed",
    value: Number(raw.value || 0),
    maxDiscount:
      raw.maxDiscount !== null && raw.maxDiscount !== undefined
        ? Number(raw.maxDiscount)
        : undefined,
    minSubtotal: Number(raw.minSubtotal || 0),
    badge: String(raw.badge || "PROMO"),
    quota: 1,
    usedCount: 0,
    expiresAt: "2099-12-31",
    active: true,
  };
}

export async function fetchCurrentUserProfile(): Promise<AuthUser | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isAdmin } = await supabase.rpc("check_is_admin");
  const localPrefs = readLocalUidPrefs();

  const meta = user.user_metadata || {};
  const displayName =
    String(meta.full_name || meta.name || meta.username || "").trim() ||
    (user.email ? user.email.split("@")[0] : "Pengguna Google");
  const rawAvatar =
    typeof meta.avatar_url === "string"
      ? meta.avatar_url.trim()
      : typeof meta.picture === "string"
      ? meta.picture.trim()
      : "";
  const avatarUrl = /^https:\/\/[^\s"'<>]+$/i.test(rawAvatar)
    ? rawAvatar
    : undefined;

  return {
    id: user.id,
    username: displayName,
    email: user.email || "",
    avatarUrl,
    role: isAdmin === true ? "Admin" : "User",
    favoriteGame: localPrefs.favoriteGame || "Wuthering Waves",
  };
}

export async function fetchUserPersonalOrders(email: string): Promise<StoreOrder[]> {
  const supabase = getSupabaseBrowserClient();
  const cleanEmail = email.trim().toLowerCase();
  if (!supabase || !cleanEmail) return [];

  const { data } = await supabase
    .from("orders")
    .select("*")
    .ilike("user_email", cleanEmail)
    .order("created_at", { ascending: false });

  return data ? data.map(mapOrderRow) : [];
}

export async function lookupPublicOrdersDb(keyword: string): Promise<StoreOrder[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || keyword.trim().length < 4) return [];

  const { data, error } = await supabase.rpc("lookup_public_order", {
    p_keyword: keyword.trim(),
  });
  if (error || !data) return [];
  return data.map(mapOrderRow);
}

export interface PlaceOrderPayload {
  customerName: string;
  userEmail?: string;
  customerWhatsapp?: string;
  gameUid: string;
  gameServer: string;
  loginMethod: string;
  safePlayHours: string;
  notes?: string;
  paymentMethod: string;
  couponCode?: string;
  items: Array<{
    id: number;
    productId?: number;
    bannerId?: number;
    name: string;
    qty: number;
    variantId?: string;
  }>;
}

export async function placeValidatedOrderDb(payload: PlaceOrderPayload) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Koneksi database belum terkonfigurasi.");
  }

  const normalizedItems = payload.items.map((item, idx) =>
    idx === 0 && payload.customerWhatsapp
      ? { ...item, customerWhatsapp: payload.customerWhatsapp }
      : item
  );

  const { data, error } = await supabase.rpc("place_joki_order", {
    p_customer_name: payload.customerName,
    p_user_email: payload.userEmail || null,
    p_game_uid: payload.gameUid,
    p_game_server: payload.gameServer,
    p_login_method: payload.loginMethod,
    p_safe_play_hours: payload.safePlayHours,
    p_notes: payload.notes || null,
    p_payment_method: payload.paymentMethod,
    p_coupon_code: payload.couponCode || null,
    p_items: normalizedItems,
  });

  if (error) {
    throw new Error(error.message || "Gagal memproses pesanan di server.");
  }

  return data as {
    invoice_code: string;
    subtotal: number;
    discount_amount: number;
    payment_fee: number;
    amount: number;
    coupon_code?: string | null;
    item_summary: string;
    items: Array<{ name: string; game: string; qty: number; price: number }>;
    game: string;
    worker_id?: number | null;
    worker_name?: string | null;
    worker_commission?: number | null;
    created_at: string;
  };
}

// --- Admin CRUD Persistence Helpers ---

export async function saveStoreSettingsDb(config: StoreConfigState) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Koneksi database belum terkonfigurasi.");
  const { data, error } = await supabase.from("store_settings").upsert({
    id: 1,
    store_name: config.storeName,
    wa_number: config.waNumber,
    facebook_url: config.facebookUrl || "https://www.facebook.com",
    promo_discount: Math.max(0, Math.round(config.promoDiscount || 0)),
    announcement: config.announcement || "",
    maintenance_mode: Boolean(config.maintenanceMode),
    default_worker_commission: Math.min(
      100,
      Math.max(0, Math.round(config.defaultWorkerCommission ?? 0))
    ),
    game_availability: config.gameAvailability || defaultGameAvailability,
    updated_at: new Date().toISOString(),
  }).select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0)
    throw new Error("Pengaturan tidak tersimpan (akses ditolak).");
  requestStorefrontRevalidate();
}

export async function upsertServiceDb(
  prod: ManagedProduct,
  isNew = false
): Promise<ManagedProduct> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return prod;

  const mode: GameAvailabilityMode =
    prod.availabilityMode || (prod.active === false ? "hidden" : "active");

  const rowPayload: Record<string, unknown> = {
    name: prod.name,
    game: prod.game,
    category: prod.category,
    pricing_mode: prod.pricingMode || "fixed",
    allow_multi_select: Boolean(prod.allowMultiSelect),
    unit_label: prod.unitLabel || null,
    min_qty: prod.minQty || 1,
    price: Math.max(0, Math.round(prod.price || 0)),
    has_estimated_time: prod.hasEstimatedTime ?? true,
    estimated_time: prod.estimatedTime || "",
    image_url: prod.image || "/images/image.png",
    is_popular: Boolean(prod.popular),
    has_slot: Boolean(prod.hasSlot),
    slot_stock: Math.max(0, Math.round(prod.stock || 0)),
    has_detail: Boolean(prod.hasDetail),
    detail_info: prod.detailInfo || null,
    variants: prod.variants || [],
    availability_mode: mode,
    is_active: mode !== "hidden",
    updated_at: new Date().toISOString(),
  };

  if (!isNew && prod.id) {
    const { data, error } = await supabase
      .from("services")
      .update(rowPayload)
      .eq("id", prod.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    requestStorefrontRevalidate();
    return mapServiceRow(data);
  }

  const { data, error } = await supabase
    .from("services")
    .insert(rowPayload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  requestStorefrontRevalidate();
  return mapServiceRow(data);
}

export async function deleteServiceDb(id: number) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("services")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0)
    throw new Error("Layanan tidak ditemukan atau tidak diizinkan.");
  requestStorefrontRevalidate();
}

export async function syncMissingCatalogServicesDb(
  items: ManagedProduct[]
): Promise<ManagedProduct[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || items.length === 0) return [];

  const payloads = items.map((prod) => ({
    id: prod.id,
    name: prod.name,
    game: prod.game,
    category: prod.category,
    pricing_mode: prod.pricingMode || "fixed",
    allow_multi_select: Boolean(prod.allowMultiSelect),
    unit_label: prod.unitLabel || null,
    min_qty: prod.minQty || 1,
    price: Math.max(0, Math.round(prod.price || 0)),
    has_estimated_time: prod.hasEstimatedTime ?? true,
    estimated_time: prod.estimatedTime || "",
    image_url: prod.image || "/images/image.png",
    is_popular: Boolean(prod.popular),
    has_slot: Boolean(prod.hasSlot),
    slot_stock: Math.max(0, Math.round(prod.stock || 0)),
    has_detail: Boolean(prod.hasDetail),
    detail_info: prod.detailInfo || null,
    variants: prod.variants || [],
    availability_mode: prod.availabilityMode || (prod.active === false ? "hidden" : "active"),
    is_active: (prod.availabilityMode || (prod.active === false ? "hidden" : "active")) !== "hidden",
    sort_order: 21,
    updated_at: new Date().toISOString(),
  }));

  const { data, error } = await supabase
    .from("services")
    .upsert(payloads, { onConflict: "id", ignoreDuplicates: true })
    .select("*");
  if (error) throw new Error(error.message);
  requestStorefrontRevalidate();
  return (data || []).map(mapServiceRow);
}

export async function upsertBannerDb(
  banner: BannerSlide,
  isNew = false
): Promise<BannerSlide> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return banner;

  const rowPayload: Record<string, unknown> = {
    product_id: banner.productId > 0 ? banner.productId : null,
    name: banner.name,
    subtitle: banner.subtitle || "",
    game: banner.game,
    price: Math.max(0, Math.round(banner.price || 0)),
    product_image: banner.productImage,
    banner_image: banner.bannerImage || banner.productImage,
    tag: banner.tag,
    accent_glow: banner.accentGlow,
    is_active: true,
  };

  if (!isNew && banner.id) {
    const { data, error } = await supabase
      .from("banners")
      .update(rowPayload)
      .eq("id", banner.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    requestStorefrontRevalidate();
    return mapBannerRow(data);
  }

  const { data, error } = await supabase
    .from("banners")
    .insert(rowPayload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  requestStorefrontRevalidate();
  return mapBannerRow(data);
}

export async function deleteBannerDb(id: number) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("banners")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0)
    throw new Error("Banner tidak ditemukan atau tidak diizinkan.");
  requestStorefrontRevalidate();
}

export async function upsertCouponDb(coupon: CouponData, originalCode?: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const row = {
    code: coupon.code.toUpperCase(),
    title: coupon.title,
    description: coupon.description || "",
    discount_type: coupon.type,
    discount_value: Math.max(0, Math.round(coupon.value || 0)),
    max_discount:
      coupon.maxDiscount && coupon.maxDiscount > 0
        ? Math.round(coupon.maxDiscount)
        : null,
    min_subtotal: Math.max(0, Math.round(coupon.minSubtotal || 0)),
    badge: coupon.badge || "",
    quota: Math.max(1, Math.round(coupon.quota || 50)),
    expires_at: coupon.expiresAt || "2027-12-31",
    is_active: Boolean(coupon.active),
  };
  if (originalCode) {
    // Edit (termasuk ganti kode): UPDATE tanpa menyentuh used_count
    const { data, error } = await supabase
      .from("coupons")
      .update(row)
      .eq("code", originalCode.toUpperCase())
      .select("code");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error("Kupon tidak ditemukan atau tidak diizinkan.");
    return;
  }
  const { error } = await supabase.from("coupons").insert({ ...row, used_count: 0 });
  if (error) throw new Error(error.message);
}

export async function setCouponActiveDb(code: string, active: boolean) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("coupons")
    .update({ is_active: active })
    .eq("code", code.toUpperCase())
    .select("code");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Kupon tidak ditemukan atau tidak diizinkan.");
}

export async function patchServiceDb(
  id: number,
  patch: Record<string, unknown>
): Promise<ManagedProduct> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Supabase tidak tersedia");
  const { data, error } = await supabase
    .from("services")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Layanan tidak ditemukan atau tidak diizinkan.");
  requestStorefrontRevalidate();
  return mapServiceRow(data);
}

/** Ubah stok slot relatif terhadap nilai TERBARU di DB (optimistic concurrency). */
export async function adjustServiceStockDb(id: number, delta: number): Promise<number> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Supabase tidak tersedia");
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: cur, error: readErr } = await supabase
      .from("services")
      .select("slot_stock")
      .eq("id", id)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!cur) throw new Error("Layanan tidak ditemukan.");
    const current = Number(cur.slot_stock) || 0;
    const next = Math.max(0, current + delta);
    const { data, error } = await supabase
      .from("services")
      .update({ slot_stock: next, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("slot_stock", current)
      .select("slot_stock");
    if (error) throw new Error(error.message);
    if (data && data.length > 0) {
      requestStorefrontRevalidate();
      return Number(data[0].slot_stock) || 0;
    }
  }
  throw new Error("Stok sedang berubah, coba lagi.");
}

export async function setWorkerStatusDb(id: number, status: JokiWorker["status"]) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("joki_workers")
    .update({ status: UI_TO_DB_WORKER_STATUS[status] || "Available" })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Penjoki tidak ditemukan atau tidak diizinkan.");
}

export async function deleteCouponDb(code: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("coupons")
    .delete()
    .eq("code", code.toUpperCase())
    .select("code");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0)
    throw new Error("Kupon tidak ditemukan atau tidak diizinkan.");
}

export async function upsertWorkerDb(
  worker: JokiWorker,
  isNew = false
): Promise<JokiWorker> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return worker;

  const rowPayload = {
    name: worker.name,
    handle: worker.handle,
    games: worker.games,
    commission_rate: Math.min(100, Math.max(0, Math.round(worker.commissionRate))),
    max_slots: Math.max(1, Math.round(worker.maxSlots || 5)),
    status: UI_TO_DB_WORKER_STATUS[worker.status] || "Available",
    is_active: true,
  };

  if (!isNew && worker.id) {
    const { data, error } = await supabase
      .from("joki_workers")
      .update(rowPayload)
      .eq("id", worker.id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return mapWorkerRow(data);
    throw new Error("Penjoki tidak ditemukan atau tidak diizinkan.");
  }

  const { data, error } = await supabase
    .from("joki_workers")
    .insert(rowPayload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapWorkerRow(data);
}

export async function deleteWorkerDb(id: number) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("joki_workers")
    .update({ is_active: false })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0)
    throw new Error("Penjoki tidak ditemukan atau tidak diizinkan.");
}

export async function updateOrderDb(
  invoiceCode: string,
  patch: {
    status?: OrderStatus;
    workerId?: number | null;
    workerName?: string | null;
    workerCommission?: number | null;
    progressNote?: string | null;
    deadline?: string | null;
    proofImages?: string[];
    customerWhatsapp?: string | null;
  }
) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const dbPatch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.status !== undefined) dbPatch.status = patch.status;
  if (patch.workerId !== undefined) dbPatch.worker_id = patch.workerId;
  if (patch.workerName !== undefined) dbPatch.worker_name = patch.workerName;
  if (patch.workerCommission !== undefined)
    dbPatch.worker_commission = patch.workerCommission;
  if (patch.progressNote !== undefined) dbPatch.progress_note = patch.progressNote;
  if (patch.deadline !== undefined) dbPatch.deadline = patch.deadline;
  if (patch.proofImages !== undefined) dbPatch.proof_images = patch.proofImages;
  if (patch.customerWhatsapp !== undefined)
    dbPatch.customer_whatsapp = patch.customerWhatsapp;

  const { data, error } = await supabase
    .from("orders")
    .update(dbPatch)
    .eq("invoice_code", invoiceCode)
    .select("invoice_code");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Order tidak ditemukan atau tidak diizinkan.");
}

export async function deleteOrderDb(invoiceCode: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from("orders")
    .delete()
    .eq("invoice_code", invoiceCode)
    .select("invoice_code");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Order tidak ditemukan atau tidak diizinkan.");
}
