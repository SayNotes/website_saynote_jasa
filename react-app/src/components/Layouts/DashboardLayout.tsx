"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import DashboardSidebar from "@/components/Blocks/DashboardSidebar";
import DashboardNavbar from "@/components/Blocks/DashboardNavbar";
import DashboardStats from "@/components/Blocks/DashboardStats";
import AppImage from "@/components/Elements/AppImage";
import ConfirmDialog from "@/components/Elements/ConfirmDialog";
import {
  ProductNotesSidePanel,
  OrderNotesSidePanel,
  BannerPreviewSidePanel,
} from "@/components/Blocks/DashboardSidePanels";

const DashboardChart = dynamic(
  () => import("@/components/Blocks/DashboardChart"),
  {
    loading: () => (
      <div className="h-64 rounded-xl bg-zinc-900/60 border border-zinc-800 animate-pulse" />
    ),
  }
);
import {
  Plus,
  Trash as Trash2,
  CheckCircle as CheckCircle2,
  Clock,
  XCircle,
  PlayCircle,
  Hourglass,
  FloppyDisk as Save,
  GameController as Gamepad2,
  Lock,
  PencilSimple as Pencil,
  DownloadSimple as Download,
  Star,
  UploadSimple as Upload,
  Ticket,
  ChatCenteredText as MessageSquareQuote,
  Info,
  Images,
  UsersThree,
  SlidersHorizontal,
  X,
  Copy,
  ListChecks,
  ClipboardText,
  NotePencil,
  MagnifyingGlass,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import {
  useAppDispatch,
  useAppSelector,
  addProduct,
  updateProduct,
  deleteProduct,
  updateStoreConfig,
  setGameAvailability,
  defaultGameAvailability,
  useHydrated,
  addBanner,
  updateBanner,
  deleteBanner,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  addWorker,
  updateWorker,
  deleteWorker,
  updateOrderStatus,
  updateOrderDetails,
  deleteOrder,
  hydrateCatalog,
  pushToast,
  ManagedProduct,
  StoreConfigState,
  BannerSlide,
  CouponData,
  JokiWorker,
  StoreOrder,
  OrderStatus,
  GameAvailabilityMode,
} from "@/store/ReduxProvider";
import {
  gameCategoriesMap,
  GameTitle,
  ProductPricingMode,
  ProductVariant,
} from "@/data/products";
import { parsePricelistText } from "@/utils/pricelistParser";
import { uploadImageToStorage } from "@/lib/supabase/storage";
import {
  deleteBannerDb,
  deleteCouponDb,
  deleteOrderDb,
  deleteServiceDb,
  deleteWorkerDb,
  fetchDashboardSnapshot,
  saveStoreSettingsDb,
  updateOrderDb,
  upsertBannerDb,
  upsertCouponDb,
  upsertServiceDb,
  upsertWorkerDb,
  setCouponActiveDb,
  patchServiceDb,
  adjustServiceStockDb,
  setWorkerStatusDb,
} from "@/lib/supabase/api";
import { InstantLink as Link } from "@/context/InstantNav";

const ALL_GAMES: Array<GameTitle> = [
  "Wuthering Waves",
  "Genshin Impact",
  "Honkai Star Rail",
  "Arknights: Endfield",
];

const imagePresets = [
  {
    label: "Wuthering Waves",
    url: "/images/wuwa-icon.jpg",
  },
  {
    label: "Honkai Star Rail",
    url: "/images/e52da5a31de788599378924f0e639557.webp",
  },
  {
    label: "Genshin Impact",
    url: "/images/54795ec619ebda94c86d00184861c96f.webp",
  },
  {
    label: "Arknights: Endfield",
    url: "/images/endfield-icon.jpg",
  },
  { label: "Banner WuWa 16:9", url: "/images/banner-wuwa.jpg" },
  { label: "Banner Genshin 16:9", url: "/images/banner-genshin.jpg" },
  { label: "Banner HSR 16:9", url: "/images/banner-hsr.jpg" },
  { label: "Banner Endfield 16:9", url: "/images/banner-endfield.jpg" },
];

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(Number(num) || 0));

const STATUS_LABEL: Record<OrderStatus, string> = {
  WaitingPayment: "Menunggu Bayar",
  Queued: "Antrian",
  InProgress: "Dikerjakan",
  Completed: "Selesai",
  Cancelled: "Batal",
};

/** Dasar komisi = subtotal - diskon (tanpa biaya pembayaran). Dipakai di preview & simpan. */
const commissionBaseOf = (o: StoreOrder) =>
  Math.max(
    0,
    (Number(o.subTotal) || Number(o.amount) || 0) - (Number(o.discount) || 0)
  );

const errorText = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? `${fallback}: ${err.message}` : fallback;

const renderStatusPill = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle2 className="w-3.5 h-3.5" weight="fill" />
        <span>Selesai</span>
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Dikerjakan</span>
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        <span>Antrian</span>
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs font-poppins-medium">
        <XCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Batal</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-zinc-800 border-zinc-700 text-zinc-300 text-xs font-poppins-medium">
      <Clock className="w-3.5 h-3.5" />
      <span>Menunggu Bayar</span>
    </span>
  );
};

const AVAILABILITY_MODES: Array<{
  id: GameAvailabilityMode;
  label: string;
  on: string;
}> = [
  { id: "active", label: "Buka", on: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" },
  { id: "unavailable", label: "Tutup", on: "bg-amber-500/15 text-amber-300 border-amber-500/40" },
  { id: "hidden", label: "Sembunyi", on: "bg-zinc-700/60 text-zinc-100 border-zinc-600" },
];

const lowestPriceOf = (p?: ManagedProduct) => {
  if (!p) return 0;
  const vp = (p.variants || []).map((v) => v.price).filter((x) => x > 0);
  return vp.length > 0 ? Math.min(...vp) : p.price;
};

const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  desc?: string;
  action?: React.ReactNode;
}> = ({ icon, title, desc, action }) => (
  <div className="py-10 px-4 text-center space-y-3">
    <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
      {icon}
    </div>
    <div className="space-y-1">
      <h3 className="text-sm font-poppins-semi text-zinc-100">{title}</h3>
      {desc && <p className="text-xs text-zinc-500 max-w-sm mx-auto">{desc}</p>}
    </div>
    {action}
  </div>
);

const DashboardLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const authReady = useAppSelector((s) => s.auth.authReady);
  const products = useAppSelector((s) => s.catalog.products);
  const globalConfig = useAppSelector((s) => s.catalog.config);
  const banners = useAppSelector((s) => s.catalog.banners);
  const orders = useAppSelector((s) => s.catalog.orders);
  const workers = useAppSelector((s) => s.catalog.workers);
  const coupons = useAppSelector((s) => s.catalog.coupons);
  const hydrated = useHydrated();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [orderGameFilter, setOrderGameFilter] = useState("Semua");
  const [orderStatusFilter, setOrderStatusFilter] = useState("Semua");
  const [productGameFilter, setProductGameFilter] = useState("Semua");
  const [productCategoryFilter, setProductCategoryFilter] = useState("Semua");
  const [productSearchLocal, setProductSearchLocal] = useState("");
  const [productSideEditor, setProductSideEditor] = useState<
    { mode: "variant"; index: number } | { mode: "detail" } | null
  >(null);

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const executeConfirmedAction = async () => {
    if (!confirmAction || confirmLoading) return;
    setConfirmLoading(true);
    try {
      await confirmAction.onConfirm();
      setConfirmAction(null);
    } finally {
      setConfirmLoading(false);
    }
  };

  // Modal Kelola Order Joki (Status, Assign Penjoki, Catatan, Bukti Screenshot)
  const [managingOrder, setManagingOrder] = useState<StoreOrder | null>(null);
  const [orderEditForm, setOrderEditForm] = useState<{
    status: OrderStatus;
    workerId: string;
    progressNote: string;
    deadline: string;
    proofImages: string[];
  }>({
    status: "Queued",
    workerId: "",
    progressNote: "",
    deadline: "",
    proofImages: [],
  });

  // Modal Tambah / Edit Penjoki (Worker)
  const [showWorkerModal, setShowWorkerModal] = useState(false);
  const [editingWorkerId, setEditingWorkerId] = useState<number | null>(null);
  const [workerForm, setWorkerForm] = useState<{
    name: string;
    handle: string;
    games: Array<GameTitle>;
    commissionRate: string;
    maxSlots: string;
    status: JokiWorker["status"];
  }>({
    name: "",
    handle: "",
    games: ["Honkai Star Rail"],
    commissionRate: "70",
    maxSlots: "4",
    status: "Tersedia",
  });

  // Modal Tambah / Edit Layanan Joki
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [bulkPricelistText, setBulkPricelistText] = useState("");
  const [showBulkImporter, setShowBulkImporter] = useState(false);
  const [productForm, setProductForm] = useState<{
    name: string;
    game: GameTitle;
    category: string;
    price: string;
    pricingMode: ProductPricingMode;
    allowMultiSelect: boolean;
    unitLabel: string;
    minQty: string;
    variants: ProductVariant[];
    hasEstimatedTime: boolean;
    estimatedTime: string;
    hasSlot: boolean;
    stock: number;
    image: string;
    popular: boolean;
    hasDetail: boolean;
    detailInfo: string;
  }>({
    name: "",
    game: "Genshin Impact",
    category: "Rawat Akun",
    price: "",
    pricingMode: "fixed",
    allowMultiSelect: false,
    unitLabel: "Item",
    minQty: "10",
    variants: [],
    hasEstimatedTime: true,
    estimatedTime: "30 Hari",
    hasSlot: true,
    stock: 5,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: false,
    hasDetail: false,
    detailInfo: "",
  });

  // Modal Tambah / Edit Banner Carousel
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<number | null>(null);
  const [bannerForm, setBannerForm] = useState<{
    name: string;
    subtitle: string;
    game: GameTitle;
    tag: string;
    price: string;
    productImage: string;
    /** "" = slide event/info tanpa produk */
    productId: string;
  }>({
    name: "",
    subtitle: "",
    game: "Genshin Impact",
    tag: "Promo Joki",
    price: "",
    productImage: "/images/banner-genshin.jpg",
    productId: "",
  });

  // Modal Tambah / Edit Kupon
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingCouponCode, setEditingCouponCode] = useState<string | null>(
    null
  );
  const [couponForm, setCouponForm] = useState<{
    code: string;
    title: string;
    description: string;
    type: "fixed" | "percent";
    value: string;
    maxDiscount: string;
    minSubtotal: string;
    badge: string;
    quota: string;
    expiresAt: string;
    active: boolean;
  }>({
    code: "",
    title: "",
    description: "",
    type: "fixed",
    value: "15000",
    maxDiscount: "",
    minSubtotal: "0",
    badge: "Rp 15Rb",
    quota: "50",
    expiresAt: "2027-12-31",
    active: true,
  });

  const [storeConfig, setStoreConfig] =
    useState<StoreConfigState>(globalConfig);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Draft pengaturan hanya ikut data server selama admin belum mengetik,
  // supaya auto-refresh tidak menimpa isian yang belum disimpan.
  useEffect(() => {
    if (!settingsDirty) setStoreConfig(globalConfig);
  }, [globalConfig, settingsDirty]);

  const editStoreConfig = (next: StoreConfigState) => {
    setStoreConfig(next);
    setSettingsDirty(true);
  };

  // --- Sinkronisasi data dashboard dengan database ---
  const isAdmin = authUser?.role === "Admin";
  const [syncState, setSyncState] = useState<{
    status: "loading" | "ready" | "error";
    at: number | null;
    error?: string;
  }>({ status: "loading", at: null });
  const refreshingRef = useRef(false);

  const refreshData = useCallback(
    async (silent = false) => {
      if (refreshingRef.current) return;
      refreshingRef.current = true;
      if (!silent) setSyncState((s) => ({ ...s, status: "loading" }));
      try {
        const snap = await fetchDashboardSnapshot();
        dispatch(hydrateCatalog(snap));
        setSyncState({ status: "ready", at: Date.now() });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal memuat data";
        setSyncState((s) => ({ status: "error", at: s.at, error: msg }));
        if (!silent) {
          dispatch(
            pushToast({ message: `Gagal sinkron data: ${msg}`, type: "error" })
          );
        }
      } finally {
        refreshingRef.current = false;
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (!isAdmin) return;
    refreshData();
    const tick = () => {
      if (document.visibilityState === "visible") refreshData(true);
    };
    const timer = window.setInterval(tick, 45000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [isAdmin, refreshData]);

  const availableCategoriesForGame = (
    gameCategoriesMap[productForm.game] || []
  ).filter((c) => c !== "Semua Layanan" && c !== "Semua Item");

  // --- Handlers Order Joki ---
  const openManageOrderModal = (order: StoreOrder) => {
    setManagingOrder(order);
    const defaultWorkerId =
      order.workerId
        ? String(order.workerId)
        : workers.length === 1
        ? String(workers[0].id)
        : "";
    setOrderEditForm({
      status: order.status,
      workerId: defaultWorkerId,
      progressNote: order.progressNote || "",
      deadline: order.deadline || "",
      proofImages: order.proofImages ? [...order.proofImages] : [],
    });
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const publicUrl = await uploadImageToStorage(file, "proofs", {
        maxSize: 1280,
        quality: 0.84,
      });
      setOrderEditForm((prev) => ({
        ...prev,
        proofImages: [...prev.proofImages, publicUrl],
      }));
      dispatch(
        pushToast({
          message: "Bukti screenshot berhasil diunggah ke Storage",
          type: "success",
        })
      );
    } catch {
      dispatch(
        pushToast({ message: "Gagal mengunggah bukti screenshot", type: "error" })
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSaveOrderManagement = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!managingOrder) return;

    const assignedWorker = workers.find(
      (w) => String(w.id) === orderEditForm.workerId
    );
    const rate = assignedWorker
      ? assignedWorker.commissionRate
      : storeConfig.defaultWorkerCommission ?? 0;
    const commissionBase = commissionBaseOf(managingOrder);
    const keepOldCommission =
      assignedWorker &&
      managingOrder.workerId === assignedWorker.id &&
      typeof managingOrder.workerCommission === "number";
    const computedCommission = assignedWorker
      ? keepOldCommission
        ? (managingOrder.workerCommission as number)
        : Math.round((commissionBase * rate) / 100)
      : undefined;

    const updates = {
      status: orderEditForm.status,
      workerId: assignedWorker?.id,
      workerName: assignedWorker?.name,
      workerCommission: computedCommission,
      progressNote: orderEditForm.progressNote.trim() || undefined,
      deadline: orderEditForm.deadline.trim() || undefined,
      proofImages: orderEditForm.proofImages,
    };

    try {
      await updateOrderDb(managingOrder.id, {
        status: updates.status,
        workerId: assignedWorker?.id ?? null,
        workerName: assignedWorker?.name ?? null,
        workerCommission: computedCommission ?? null,
        progressNote: updates.progressNote ?? null,
        deadline: updates.deadline ?? null,
        proofImages: updates.proofImages,
      });
      dispatch(
        updateOrderDetails({
          id: managingOrder.id,
          updates,
        })
      );
      dispatch(
        pushToast({
          message: `Order ${managingOrder.id} diperbarui (${STATUS_LABEL[orderEditForm.status]})`,
          type: "success",
        })
      );
      setManagingOrder(null);
      // Status order memicu perubahan slot & kuota kupon di database
      if (updates.status !== managingOrder.status) refreshData(true);
    } catch (err) {
      dispatch(
        pushToast({
          message: errorText(err, "Gagal menyimpan update order"),
          type: "error",
        })
      );
    }
  };

  const handleQuickOrderStatusChange = async (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    const targetOrd = orders.find((o) => o.id === orderId);
    const soloWorker =
      workers.length === 1 &&
      targetOrd &&
      !targetOrd.workerId &&
      (nextStatus === "InProgress" || nextStatus === "Queued")
        ? workers[0]
        : null;
    const soloCommission =
      soloWorker && targetOrd
        ? Math.round(
            (commissionBaseOf(targetOrd) * soloWorker.commissionRate) / 100
          )
        : undefined;

    const applyChange = async () => {
      try {
        await updateOrderDb(orderId, {
          status: nextStatus,
          ...(soloWorker
            ? {
                workerId: soloWorker.id,
                workerName: soloWorker.name,
                workerCommission: soloCommission ?? 0,
              }
            : {}),
        });
        if (soloWorker) {
          dispatch(
            updateOrderDetails({
              id: orderId,
              updates: {
                status: nextStatus,
                workerId: soloWorker.id,
                workerName: soloWorker.name,
                workerCommission: soloCommission ?? 0,
              },
            })
          );
        } else {
          dispatch(updateOrderStatus({ id: orderId, status: nextStatus }));
        }
        dispatch(
          pushToast({
            message: `Order ${orderId} diubah ke ${STATUS_LABEL[nextStatus]}`,
            type: "info",
          })
        );
        // Slot layanan & kuota kupon diubah oleh trigger database
        refreshData(true);
      } catch (err) {
        dispatch(
          pushToast({
            message: errorText(err, "Gagal menyimpan perubahan status order"),
            type: "error",
          })
        );
      }
    };

    if (nextStatus === "Cancelled") {
      setConfirmAction({
        title: `Batalkan Pesanan ${orderId}?`,
        description:
          "Status pesanan akan diubah menjadi Batal dan slot/kuota kupon terkait akan dikembalikan.",
        confirmLabel: "Ya, Batalkan Order",
        onConfirm: applyChange,
      });
      return;
    }

    await applyChange();
  };

  const requestDeleteOrder = (ord: StoreOrder) => {
    setConfirmAction({
      title: `Hapus Order ${ord.id} Permanen?`,
      description: `Data pesanan milik ${ord.customer} akan dihapus permanen dari database.`,
      confirmLabel: "Ya, Hapus Order",
      onConfirm: async () => {
        try {
          await deleteOrderDb(ord.id);
          dispatch(deleteOrder(ord.id));
          setManagingOrder(null);
          dispatch(
            pushToast({
              message: `Order ${ord.id} berhasil dihapus`,
              type: "info",
            })
          );
        } catch (err) {
          dispatch(
            pushToast({
              message: errorText(err, "Gagal menghapus order"),
              type: "error",
            })
          );
        }
      },
    });
  };

  // --- Handlers Tim Penjoki (Worker) ---
  const openAddWorkerModal = () => {
    setEditingWorkerId(null);
    setWorkerForm({
      name: "",
      handle: "",
      games: ["Genshin Impact"],
      commissionRate: String(storeConfig.defaultWorkerCommission ?? 0),
      maxSlots: "4",
      status: "Tersedia",
    });
    setShowWorkerModal(true);
  };

  const openEditWorkerModal = (w: JokiWorker) => {
    setEditingWorkerId(w.id);
    setWorkerForm({
      name: w.name,
      handle: w.handle,
      games: [...w.games],
      commissionRate: String(w.commissionRate),
      maxSlots: String(w.maxSlots),
      status: w.status,
    });
    setShowWorkerModal(true);
  };

  const handleToggleWorkerGame = (game: GameTitle) => {
    setWorkerForm((prev) => {
      const exists = prev.games.includes(game);
      if (exists && prev.games.length === 1) return prev;
      return {
        ...prev,
        games: exists
          ? prev.games.filter((g) => g !== game)
          : [...prev.games, game],
      };
    });
  };

  const handleSaveWorker = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!workerForm.name.trim()) return;
    const isNew = editingWorkerId === null;
    const parsedRate = Number(workerForm.commissionRate);
    const safeRate = Number.isFinite(parsedRate)
      ? Math.max(0, Math.min(100, Math.round(parsedRate)))
      : 0;
    const payload: JokiWorker = {
      id: editingWorkerId ?? 0,
      name: workerForm.name.trim(),
      handle:
        workerForm.handle.trim() ||
        `@${workerForm.name.trim().toLowerCase().replace(/\s+/g, "_")}`,
      games: workerForm.games,
      commissionRate: safeRate,
      maxSlots: Math.max(1, Number(workerForm.maxSlots) || 4),
      status: workerForm.status,
    };
    try {
      const saved = await upsertWorkerDb(payload, isNew);
      if (!isNew) {
        dispatch(updateWorker(saved));
        dispatch(pushToast({ message: `Data penjoki ${saved.name} diperbarui`, type: "success" }));
      } else {
        dispatch(addWorker(saved));
        dispatch(pushToast({ message: `Penjoki ${saved.name} ditambahkan`, type: "success" }));
      }
      setShowWorkerModal(false);
    } catch (err) {
      dispatch(
        pushToast({ message: errorText(err, "Gagal menyimpan data penjoki"), type: "error" })
      );
    }
  };

  const handleCycleWorkerStatus = async (w: JokiWorker) => {
    const nextStatus: JokiWorker["status"] =
      w.status === "Tersedia"
        ? "Sibuk"
        : w.status === "Sibuk"
        ? "Libur"
        : "Tersedia";
    const next = { ...w, status: nextStatus };
    dispatch(updateWorker(next));
    try {
      await setWorkerStatusDb(w.id, nextStatus);
    } catch {
      dispatch(updateWorker(w));
      dispatch(pushToast({ message: "Gagal mengubah status penjoki", type: "error" }));
    }
  };

  const requestDeleteWorker = (w: JokiWorker) => {
    setConfirmAction({
      title: `Hapus Anggota Penjoki "${w.name}"?`,
      description: `Data penjoki "${w.name}" (${w.handle}) akan dihapus permanen dari daftar tim.`,
      confirmLabel: "Ya, Hapus Penjoki",
      onConfirm: async () => {
        try {
          await deleteWorkerDb(w.id);
          dispatch(deleteWorker(w.id));
          dispatch(
            pushToast({
              message: `Penjoki ${w.name} dihapus dari tim`,
              type: "info",
            })
          );
        } catch (err) {
          dispatch(
            pushToast({
              message: errorText(err, "Gagal menghapus penjoki"),
              type: "error",
            })
          );
        }
      },
    });
  };

  // --- Handlers Layanan & Slot ---
  const openAddModal = () => {
    setEditingProductId(null);
    setBulkPricelistText("");
    setShowBulkImporter(false);
    setProductSideEditor(null);
    setProductForm({
      name: "",
      game: "Wuthering Waves",
      category: "Rawat Akun",
      price: "",
      pricingMode: "fixed",
      allowMultiSelect: false,
      unitLabel: "Item",
      minQty: "10",
      variants: [],
      hasEstimatedTime: false,
      estimatedTime: "",
      hasSlot: false,
      stock: 5,
      image: "/images/wuwa-icon.jpg",
      popular: false,
      hasDetail: false,
      detailInfo: "",
    });
    setShowProductModal(true);
  };

  const openEditModal = (prod: ManagedProduct) => {
    setEditingProductId(prod.id);
    setBulkPricelistText("");
    setShowBulkImporter(false);
    setProductSideEditor(null);
    setProductForm({
      name: prod.name,
      game: prod.game,
      category: prod.category,
      price: String(prod.price),
      pricingMode: prod.pricingMode || "fixed",
      allowMultiSelect: Boolean(prod.allowMultiSelect),
      unitLabel: prod.unitLabel || "Item",
      minQty: String(prod.minQty ?? 10),
      variants: (prod.variants || []).map((v) => ({ ...v })),
      hasEstimatedTime:
        typeof prod.hasEstimatedTime === "boolean" ? prod.hasEstimatedTime : true,
      estimatedTime: prod.estimatedTime || "",
      hasSlot: Boolean(prod.hasSlot),
      stock: prod.stock,
      image: prod.image,
      popular: Boolean(prod.popular),
      hasDetail: Boolean(prod.hasDetail),
      detailInfo: prod.detailInfo || "",
    });
    setShowProductModal(true);
  };

  const openDuplicateModal = (prod: ManagedProduct) => {
    setEditingProductId(null);
    setBulkPricelistText("");
    setShowBulkImporter(false);
    setProductSideEditor(null);
    setProductForm({
      name: `${prod.name} (Salinan)`,
      game: prod.game,
      category: prod.category,
      price: String(prod.price),
      pricingMode: prod.pricingMode || "fixed",
      allowMultiSelect: Boolean(prod.allowMultiSelect),
      unitLabel: prod.unitLabel || "Item",
      minQty: String(prod.minQty ?? 10),
      variants: (prod.variants || []).map((v, idx) => ({
        ...v,
        id: `v-${Date.now()}-${idx + 1}`,
      })),
      hasEstimatedTime:
        typeof prod.hasEstimatedTime === "boolean" ? prod.hasEstimatedTime : true,
      estimatedTime: prod.estimatedTime || "",
      hasSlot: Boolean(prod.hasSlot),
      stock: prod.stock,
      image: prod.image,
      popular: false,
      hasDetail: Boolean(prod.hasDetail),
      detailInfo: prod.detailInfo || "",
    });
    setShowProductModal(true);
    dispatch(
      pushToast({
        message: "Layanan disalin — sesuaikan nama/harga lalu simpan",
        type: "info",
      })
    );
  };

  const handleImportBulkPricelist = (replaceExisting: boolean) => {
    const parsed = parsePricelistText(bulkPricelistText);
    if (parsed.length === 0) {
      dispatch(
        pushToast({
          message:
            "Format tidak terbaca. Gunakan contoh: Act 1: Rp 15.000 atau Daily = 7k",
          type: "error",
        })
      );
      return;
    }
    const applyImport = () => {
      const detectedUnit = parsed.find((v) => v.unitLabel)?.unitLabel;
      setProductForm((prev) => ({
        ...prev,
        pricingMode:
          prev.pricingMode === "fixed"
            ? detectedUnit
              ? "per_unit"
              : "variants"
            : prev.pricingMode,
        unitLabel: detectedUnit || prev.unitLabel,
        variants: replaceExisting ? parsed : [...prev.variants, ...parsed],
      }));
      setBulkPricelistText("");
      setShowBulkImporter(false);
      dispatch(
        pushToast({
          message: `${parsed.length} varian berhasil diimpor dari teks pricelist`,
          type: "success",
        })
      );
    };

    if (replaceExisting && productForm.variants.length > 0) {
      setConfirmAction({
        title: "Timpa Semua Varian Lama?",
        description: `Seluruh ${productForm.variants.length} varian yang sudah ada pada layanan ini akan diganti dengan daftar pricelist baru.`,
        confirmLabel: "Ya, Timpa Varian",
        onConfirm: applyImport,
      });
      return;
    }

    applyImport();
  };

  const handleAddEmptyVariant = () => {
    setProductForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: `v-${Date.now()}-${prev.variants.length + 1}`,
          label: "",
          price: 0,
        },
      ],
    }));
  };

  const handleUpdateVariantField = (
    idx: number,
    patch: Partial<ProductVariant>
  ) => {
    setProductForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    }));
  };

  const handleRemoveVariant = (idx: number) => {
    setProductForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
    setProductSideEditor((prev) => {
      if (!prev || prev.mode !== "variant") return prev;
      if (prev.index === idx) return null;
      if (prev.index > idx) return { mode: "variant", index: prev.index - 1 };
      return prev;
    });
  };

  const handleSaveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      dispatch(pushToast({ message: "Nama layanan wajib diisi", type: "error" }));
      return;
    }

    const cleanVariants =
      productForm.pricingMode !== "fixed"
        ? productForm.variants
            .map((v, idx) => ({
              ...v,
              id: v.id || `v-${Date.now()}-${idx + 1}`,
              label: v.label.trim(),
              price: Math.max(0, Number(v.price) || 0),
              maxPrice:
                v.maxPrice && Number(v.maxPrice) > Number(v.price)
                  ? Number(v.maxPrice)
                  : undefined,
              badge: v.badge?.trim() || undefined,
              image: v.image?.trim() || undefined,
              description: v.description?.trim() || undefined,
              unitLabel:
                productForm.pricingMode === "per_unit"
                  ? v.unitLabel?.trim() || productForm.unitLabel.trim() || "Item"
                  : undefined,
            }))
            .filter((v) => v.label && v.price > 0)
        : undefined;

    if (
      productForm.pricingMode !== "fixed" &&
      (!cleanVariants || cleanVariants.length === 0)
    ) {
      dispatch(
        pushToast({
          message: "Tambahkan minimal 1 varian dengan nama dan harga valid",
          type: "error",
        })
      );
      return;
    }

    const computedPrice =
      cleanVariants && cleanVariants.length > 0
        ? Math.min(...cleanVariants.map((v) => v.price))
        : Number(productForm.price) || 0;

    if (computedPrice <= 0) {
      dispatch(
        pushToast({ message: "Harga layanan harus lebih dari Rp 0", type: "error" })
      );
      return;
    }

    const existingProd =
      editingProductId !== null
        ? products.find((p) => p.id === editingProductId)
        : undefined;

    const payload: ManagedProduct = {
      id: editingProductId ?? Date.now(),
      name: productForm.name.trim(),
      game: productForm.game,
      category: productForm.category,
      price: computedPrice,
      pricingMode: productForm.pricingMode,
      allowMultiSelect:
        productForm.pricingMode === "variants"
          ? productForm.allowMultiSelect
          : false,
      unitLabel:
        productForm.pricingMode === "per_unit"
          ? productForm.unitLabel.trim() || "Item"
          : undefined,
      minQty:
        productForm.pricingMode === "per_unit"
          ? Math.max(1, Number(productForm.minQty) || 1)
          : undefined,
      variants: cleanVariants,
      hasEstimatedTime: productForm.hasEstimatedTime,
      estimatedTime: productForm.estimatedTime.trim(),
      hasSlot: productForm.hasSlot,
      stock: productForm.hasSlot ? Math.max(0, Number(productForm.stock) || 0) : 0,
      image: productForm.image,
      popular: productForm.popular,
      hasDetail: productForm.hasDetail,
      detailInfo: productForm.detailInfo.trim() || undefined,
      availabilityMode: existingProd
        ? existingProd.availabilityMode ||
          (existingProd.active === false ? "hidden" : "active")
        : "active",
      active: existingProd ? existingProd.active !== false : true,
    };

    const isNew = editingProductId === null;
    try {
      const saved = await upsertServiceDb(payload, isNew);
      if (!isNew) {
        dispatch(updateProduct(saved));
        dispatch(pushToast({ message: "Layanan joki diperbarui", type: "success" }));
      } else {
        dispatch(addProduct(saved));
        dispatch(pushToast({ message: "Layanan joki baru ditambahkan", type: "success" }));
      }
      setShowProductModal(false);
      setActiveTab("products");
    } catch (err) {
      dispatch(
        pushToast({ message: errorText(err, "Gagal menyimpan layanan"), type: "error" })
      );
    }
  };

  const handleAdjustStock = async (prod: ManagedProduct, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    dispatch(updateProduct({ ...prod, stock: nextStock }));
    try {
      const serverStock = await adjustServiceStockDb(prod.id, delta);
      dispatch(updateProduct({ ...prod, stock: serverStock }));
    } catch {
      dispatch(updateProduct(prod));
      dispatch(pushToast({ message: "Gagal mengubah stok slot", type: "error" }));
    }
  };

  const requestDeleteProduct = (prod: ManagedProduct) => {
    setConfirmAction({
      title: "Hapus Layanan Permanen?",
      description: `Layanan "${prod.name}" (${prod.game}) akan dihapus dari katalog dan database toko.`,
      confirmLabel: "Ya, Hapus Layanan",
      onConfirm: async () => {
        try {
          await deleteServiceDb(prod.id);
          dispatch(deleteProduct(prod.id));
          dispatch(
            pushToast({
              message: `Layanan "${prod.name}" berhasil dihapus`,
              type: "info",
            })
          );
        } catch (err) {
          dispatch(
            pushToast({
              message: errorText(err, "Gagal menghapus layanan"),
              type: "error",
            })
          );
        }
      },
    });
  };

  const handleProductImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const publicUrl = await uploadImageToStorage(file, "services", {
        maxSize: 640,
        quality: 0.84,
      });
      setProductForm((prev) => ({ ...prev, image: publicUrl }));
      dispatch(
        pushToast({
          message: "Gambar layanan berhasil diunggah ke Storage",
          type: "success",
        })
      );
    } catch {
      dispatch(pushToast({ message: "Gagal mengunggah gambar layanan", type: "error" }));
    } finally {
      e.target.value = "";
    }
  };

  const handleVariantImageUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const publicUrl = await uploadImageToStorage(file, "variants", {
        maxSize: 256,
        quality: 0.85,
      });
      handleUpdateVariantField(idx, { image: publicUrl });
      dispatch(
        pushToast({
          message: "Ikon material/varian berhasil diunggah ke Storage",
          type: "success",
        })
      );
    } catch {
      dispatch(pushToast({ message: "Gagal mengunggah gambar varian", type: "error" }));
    } finally {
      e.target.value = "";
    }
  };

  const handleTogglePopular = (prod: ManagedProduct) => {
    const next = { ...prod, popular: !prod.popular };
    dispatch(updateProduct(next));
    patchServiceDb(prod.id, { is_popular: next.popular }).catch(() => {
      dispatch(updateProduct(prod));
      dispatch(pushToast({ message: "Gagal mengubah label populer", type: "error" }));
    });
  };

  const handleChangeProductAvailability = async (
    prod: ManagedProduct,
    nextMode: GameAvailabilityMode
  ) => {
    const next: ManagedProduct = {
      ...prod,
      availabilityMode: nextMode,
      active: nextMode !== "hidden",
    };
    dispatch(updateProduct(next));
    try {
      await patchServiceDb(prod.id, {
        availability_mode: nextMode,
        is_active: nextMode !== "hidden",
      });
      const statusText =
        nextMode === "active"
          ? "dibuka di toko"
          : nextMode === "unavailable"
          ? "ditutup sementara (tampil abu-abu)"
          : "disembunyikan dari toko";
      dispatch(
        pushToast({
          message: `Produk "${prod.name}" ${statusText}`,
          type: "info",
        })
      );
    } catch {
      dispatch(updateProduct(prod));
      dispatch(
        pushToast({
          message: "Gagal mengubah status produk",
          type: "error",
        })
      );
    }
  };

  // --- Handlers Kupon ---
  const openAddCouponModal = () => {
    setEditingCouponCode(null);
    setCouponForm({
      code: "",
      title: "",
      description: "",
      type: "fixed",
      value: "15000",
      maxDiscount: "",
      minSubtotal: "0",
      badge: "Rp 15Rb",
      quota: "50",
      expiresAt: "2027-12-31",
      active: true,
    });
    setShowCouponModal(true);
  };

  const openEditCouponModal = (coupon: CouponData) => {
    setEditingCouponCode(coupon.code);
    setCouponForm({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      type: coupon.type,
      value: String(coupon.value),
      maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : "",
      minSubtotal: String(coupon.minSubtotal),
      badge: coupon.badge,
      quota: String(coupon.quota),
      expiresAt: coupon.expiresAt,
      active: coupon.active,
    });
    setShowCouponModal(true);
  };

  const handleSaveCoupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanCode = couponForm.code.trim().toUpperCase().replace(/\s+/g, "");
    const valNum = Number(couponForm.value) || 0;
    const couponError = !cleanCode
      ? "Kode kupon wajib diisi"
      : !couponForm.title.trim()
      ? "Judul promo wajib diisi"
      : valNum <= 0
      ? "Nilai diskon harus lebih dari 0"
      : couponForm.type === "percent" && valNum > 100
      ? "Diskon persen maksimal 100%"
      : coupons.some((c) => c.code === cleanCode && c.code !== editingCouponCode)
      ? `Kode ${cleanCode} sudah dipakai kupon lain`
      : null;
    if (couponError) {
      dispatch(pushToast({ message: couponError, type: "error" }));
      return;
    }

    const existing = coupons.find((c) => c.code === editingCouponCode);
    const autoBadge =
      couponForm.badge.trim() ||
      (couponForm.type === "percent"
        ? `${valNum}% OFF`
        : `Rp ${Math.round(valNum / 1000)}Rb`);

    const payload: CouponData = {
      code: cleanCode,
      title: couponForm.title.trim(),
      description:
        couponForm.description.trim() ||
        `Diskon ${autoBadge} untuk layanan joki pilihan`,
      type: couponForm.type,
      value: valNum,
      maxDiscount:
        couponForm.type === "percent" && couponForm.maxDiscount
          ? Number(couponForm.maxDiscount)
          : undefined,
      minSubtotal: Number(couponForm.minSubtotal) || 0,
      badge: autoBadge,
      quota: Math.max(1, Number(couponForm.quota) || 1),
      usedCount: existing?.usedCount ?? 0,
      expiresAt: couponForm.expiresAt || "2027-12-31",
      active: couponForm.active,
    };

    try {
      await upsertCouponDb(payload, editingCouponCode || undefined);
      if (editingCouponCode) {
        dispatch(updateCoupon({ originalCode: editingCouponCode, data: payload }));
      } else {
        dispatch(addCoupon(payload));
      }
      setShowCouponModal(false);
      dispatch(pushToast({ message: `Kupon ${cleanCode} disimpan`, type: "success" }));
    } catch (err) {
      dispatch(
        pushToast({ message: errorText(err, "Gagal menyimpan kupon"), type: "error" })
      );
    }
  };

  const handleToggleCouponActive = (coupon: CouponData) => {
    const next = { ...coupon, active: !coupon.active };
    dispatch(
      updateCoupon({
        originalCode: coupon.code,
        data: next,
      })
    );
    setCouponActiveDb(coupon.code, next.active).catch(() => {
      dispatch(updateCoupon({ originalCode: coupon.code, data: coupon }));
      dispatch(pushToast({ message: "Gagal mengubah status kupon", type: "error" }));
    });
  };

  const requestDeleteCoupon = (c: CouponData) => {
    setConfirmAction({
      title: `Hapus Kode Kupon "${c.code}"?`,
      description: `Kupon "${c.code}" (${c.title}) akan dihapus permanen dan tidak bisa lagi diklaim pembeli.`,
      confirmLabel: "Ya, Hapus Kupon",
      onConfirm: async () => {
        try {
          await deleteCouponDb(c.code);
          dispatch(deleteCoupon(c.code));
          dispatch(
            pushToast({
              message: `Kupon ${c.code} berhasil dihapus`,
              type: "info",
            })
          );
        } catch (err) {
          dispatch(
            pushToast({
              message: errorText(err, "Gagal menghapus kupon"),
              type: "error",
            })
          );
        }
      },
    });
  };

  // --- Handlers Banner ---
  const openAddBannerModal = () => {
    setEditingBannerId(null);
    setBannerForm({
      name: "",
      subtitle: "",
      game: "Genshin Impact",
      tag: "Promo Joki",
      price: "",
      productImage: "/images/banner-genshin.jpg",
      productId: "",
    });
    setShowBannerModal(true);
  };

  const openEditBannerModal = (banner: BannerSlide) => {
    setEditingBannerId(banner.id);
    setBannerForm({
      name: banner.name,
      subtitle: banner.subtitle,
      game: banner.game,
      tag: banner.tag,
      price: banner.price ? String(banner.price) : "",
      productImage: banner.bannerImage || banner.productImage,
      productId:
        banner.productId && products.some((p) => p.id === banner.productId)
          ? String(banner.productId)
          : "",
    });
    setShowBannerModal(true);
  };

  const handleBannerImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const publicUrl = await uploadImageToStorage(file, "banners", {
        maxSize: 1280,
        quality: 0.84,
      });
      setBannerForm((prev) => ({
        ...prev,
        productImage: publicUrl,
      }));
      dispatch(
        pushToast({
          message: "Banner berhasil diunggah ke Storage",
          type: "success",
        })
      );
    } catch {
      dispatch(pushToast({ message: "Gagal mengunggah banner", type: "error" }));
    } finally {
      e.target.value = "";
    }
  };

  const handleSaveBanner = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bannerForm.name.trim()) return;

    const glowMap: Record<BannerSlide["game"], string> = {
      "Wuthering Waves":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(45, 212, 191, 0.30) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 78%)",
      "Genshin Impact":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(129, 140, 248, 0.32) 0%, rgba(59, 130, 246, 0.12) 45%, transparent 78%)",
      "Honkai Star Rail":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(244, 114, 182, 0.32) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 78%)",
      "Arknights: Endfield":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(250, 204, 21, 0.24) 0%, transparent 78%)",
    };

    const existing = banners.find((b) => b.id === editingBannerId);
    const isNew = editingBannerId === null;
    const imgSrc = bannerForm.productImage || "/images/banner-genshin.jpg";
    const payload: BannerSlide = {
      id: editingBannerId ?? 0,
      // Produk tertaut bisa diganti kapan saja (event berganti); 0 = slide event/info
      productId: Number(bannerForm.productId) || 0,
      name: bannerForm.name.trim(),
      subtitle:
        bannerForm.subtitle.trim() || `Paket joki pilihan ${bannerForm.game}`,
      game: bannerForm.game,
      tag: bannerForm.tag.trim() || bannerForm.game,
      price: Number(bannerForm.price) || 0,
      productImage: imgSrc,
      bannerImage: imgSrc,
      accentGlow: glowMap[bannerForm.game],
    };

    try {
      const saved = await upsertBannerDb(payload, isNew);
      if (!isNew) {
        dispatch(updateBanner(saved));
        dispatch(pushToast({ message: "Banner carousel diperbarui", type: "success" }));
      } else {
        dispatch(addBanner(saved));
        dispatch(pushToast({ message: "Banner carousel baru ditambahkan", type: "success" }));
      }
      setShowBannerModal(false);
    } catch (err) {
      dispatch(
        pushToast({ message: errorText(err, "Gagal menyimpan banner"), type: "error" })
      );
    }
  };

  const requestDeleteBanner = (b: BannerSlide) => {
    setConfirmAction({
      title: "Hapus Banner Beranda?",
      description: `Slide banner "${b.name}" (${b.game}) akan dihapus permanen dari halaman utama.`,
      confirmLabel: "Ya, Hapus Banner",
      onConfirm: async () => {
        try {
          await deleteBannerDb(b.id);
          dispatch(deleteBanner(b.id));
          dispatch(
            pushToast({
              message: `Banner "${b.name}" berhasil dihapus`,
              type: "info",
            })
          );
        } catch (err) {
          dispatch(
            pushToast({
              message: errorText(err, "Gagal menghapus banner"),
              type: "error",
            })
          );
        }
      },
    });
  };

  // --- Export CSV Operasional Joki (Aman dari CSV Formula Injection) ---
  const sanitizeCsvCell = (val: unknown): string => {
    const raw = String(val ?? "").replace(/\r?\n/g, " ").trim();
    const safeFormula = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safeFormula.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) {
      dispatch(
        pushToast({ message: "Tidak ada order untuk diekspor dengan filter ini", type: "info" })
      );
      return;
    }
    const headers = [
      "ID,Customer,WhatsApp,UID,Server,Game,Layanan,Koordinasi,Penjoki,Status,Amount,KomisiWorker,ProfitToko,Date",
    ];
    const rows = filteredOrders.map((o) => {
      const fee = o.workerCommission ?? 0;
      const profit = o.amount - fee;
      return [
        sanitizeCsvCell(o.id),
        sanitizeCsvCell(o.customer),
        sanitizeCsvCell(o.customerWhatsapp ? `+${o.customerWhatsapp}` : "-"),
        sanitizeCsvCell(o.uid),
        sanitizeCsvCell(o.server),
        sanitizeCsvCell(o.game),
        sanitizeCsvCell(o.item),
        sanitizeCsvCell(
          !o.loginMethod || o.loginMethod === "Koordinasi WA"
            ? "Via WhatsApp"
            : `${o.loginMethod} (${o.safePlayHours || "Bebas"})`
        ),
        sanitizeCsvCell(o.workerName || "Belum"),
        sanitizeCsvCell(STATUS_LABEL[o.status]),
        Number(o.amount) || 0,
        Number(fee) || 0,
        Number(profit) || 0,
        sanitizeCsvCell(o.date),
      ].join(",");
    });
    const blob = new Blob(["\uFEFF" + headers.concat(rows).join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "order-joki-saynote.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (savingSettings) return;
    // Status etalase per game diatur di tab Layanan; jangan ditimpa draft lama.
    const next: StoreConfigState = {
      ...storeConfig,
      waNumber: storeConfig.waNumber.replace(/[^0-9]/g, ""),
      promoDiscount: Math.max(0, Number(storeConfig.promoDiscount) || 0),
      defaultWorkerCommission: Math.min(
        100,
        Math.max(0, Number(storeConfig.defaultWorkerCommission) || 0)
      ),
      gameAvailability: globalConfig.gameAvailability,
    };
    if (next.waNumber.length < 9) {
      dispatch(pushToast({ message: "Nomor WhatsApp admin tidak valid", type: "error" }));
      return;
    }
    setSavingSettings(true);
    try {
      await saveStoreSettingsDb(next);
      dispatch(updateStoreConfig(next));
      setSettingsDirty(false);
      dispatch(pushToast({ message: "Pengaturan toko disimpan", type: "success" }));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      dispatch(
        pushToast({ message: errorText(err, "Gagal menyimpan pengaturan"), type: "error" })
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleGameModeChange = async (
    game: GameTitle,
    mode: GameAvailabilityMode
  ) => {
    const prevMode =
      globalConfig.gameAvailability?.[game] || defaultGameAvailability[game] || "active";
    if (prevMode === mode) return;
    const nextAvail = {
      ...defaultGameAvailability,
      ...(globalConfig.gameAvailability || {}),
      [game]: mode,
    };
    dispatch(setGameAvailability({ game, mode }));
    try {
      await saveStoreSettingsDb({ ...globalConfig, gameAvailability: nextAvail });
      const label =
        mode === "active"
          ? "dibuka"
          : mode === "unavailable"
          ? "ditutup sementara (abu-abu)"
          : "disembunyikan dari toko";
      dispatch(pushToast({ message: `${game} ${label}`, type: "info" }));
    } catch (err) {
      dispatch(setGameAvailability({ game, mode: prevMode }));
      dispatch(
        pushToast({ message: errorText(err, `Gagal mengubah status ${game}`), type: "error" })
      );
    }
  };

  const handleCopyTrackingLink = async (orderId: string) => {
    const trackUrl = `${window.location.origin}/cek-order?id=${encodeURIComponent(orderId)}`;
    try {
      await navigator.clipboard.writeText(trackUrl);
      dispatch(pushToast({ message: `Link tracking ${orderId} disalin`, type: "success" }));
    } catch {
      window.prompt("Salin link tracking ini:", trackUrl);
    }
  };

  // --- Live Computed Metrics (100% Real, Zero Fake Offsets) ---
  const completedOrdersList = orders.filter((o) => o.status === "Completed");
  const inProgressOrdersList = orders.filter((o) => o.status === "InProgress");
  const activeOrdersList = orders.filter(
    (o) =>
      o.status === "WaitingPayment" ||
      o.status === "Queued" ||
      o.status === "InProgress"
  );

  const grossRevenueNum = completedOrdersList.reduce((acc, o) => acc + o.amount, 0);
  const workerFeeNum = completedOrdersList.reduce(
    (acc, o) => acc + (o.workerCommission ?? 0),
    0
  );
  const netProfitNum = Math.max(0, grossRevenueNum - workerFeeNum);
  const marginPercent =
    grossRevenueNum > 0
      ? Math.round((netProfitNum / grossRevenueNum) * 100)
      : 100 - (storeConfig.defaultWorkerCommission ?? 0);

  const filteredOrders = orders.filter((o) => {
    const matchGame =
      orderGameFilter === "Semua" || o.game === orderGameFilter;
    const matchStatus =
      orderStatusFilter === "Semua" || o.status === orderStatusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.customer.toLowerCase().includes(q) ||
      o.uid.toLowerCase().includes(q) ||
      (o.customerWhatsapp || "").toLowerCase().includes(q) ||
      o.item.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      (o.workerName || "").toLowerCase().includes(q);
    return matchGame && matchStatus && matchSearch;
  });

  const filteredProducts = products.filter((p) => {
    const matchGame =
      productGameFilter === "Semua" || p.game === productGameFilter;
    const matchCat =
      productCategoryFilter === "Semua" || p.category === productCategoryFilter;
    const q = productSearchLocal.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.game.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchGame && matchCat && matchSearch;
  });

  const productFilterCategories = [
    "Semua",
    ...Array.from(
      new Set(
        products
          .filter(
            (p) => productGameFilter === "Semua" || p.game === productGameFilter
          )
          .map((p) => p.category)
      )
    ),
  ];

  const gameList = [
    "Semua",
    "Wuthering Waves",
    "Genshin Impact",
    "Honkai Star Rail",
    "Arknights: Endfield",
  ];

  // Preview komisi live saat edit modal order
  const selectedModalWorker = workers.find(
    (w) => String(w.id) === orderEditForm.workerId
  );
  const modalPreviewCommission =
    managingOrder && selectedModalWorker
      ? managingOrder.workerId === selectedModalWorker.id &&
        typeof managingOrder.workerCommission === "number"
        ? managingOrder.workerCommission
        : Math.round(
            (commissionBaseOf(managingOrder) *
              selectedModalWorker.commissionRate) /
              100
          )
      : 0;
  const modalPreviewProfit = managingOrder
    ? Math.max(0, managingOrder.amount - modalPreviewCommission)
    : 0;

  if (!hydrated || !authReady) {
    return <div className="min-h-screen bg-[#080b0e]" />;
  }

  if (!authUser || authUser.role !== "Admin") {
    return (
      <div className="min-h-screen bg-[#080b0e] text-zinc-100 flex items-center justify-center px-4">
        <div className="bg-[#10151a] border border-zinc-800 rounded-xl p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-brand">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-poppins-semi text-white">
            Akses Dashboard Terbatas
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            {authUser
              ? `Akun ${authUser.email} terdaftar sebagai Member biasa, bukan akun Admin.`
              : "Silakan login menggunakan akun Google Admin terlebih dahulu untuk mengelola antrian joki, tim penjoki, dan layanan."}
          </p>
          <div className="flex gap-3 pt-2">
            <Link href="/home" className="ui-btn-secondary flex-1">
              Ke Beranda
            </Link>
            <Link href="/login" className="ui-btn-primary flex-1">
              Login Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeGameCount = ALL_GAMES.filter(
    (g) => (globalConfig.gameAvailability?.[g] || "active") === "active"
  ).length;

  const navPrimaryAction: { label?: string; handler?: () => void } =
    activeTab === "products" || activeTab === "overview"
      ? { label: "Layanan Baru", handler: openAddModal }
      : activeTab === "workers"
      ? { label: "Tambah Penjoki", handler: openAddWorkerModal }
      : activeTab === "banners"
      ? { label: "Tambah Banner", handler: openAddBannerModal }
      : activeTab === "coupons"
      ? { label: "Tambah Kupon", handler: openAddCouponModal }
      : {};

  // Sebelum data pertama dari database masuk, jangan tampilkan data contoh
  // (penjoki/kupon bawaan) yang tombol-tombolnya pasti gagal saat diklik.
  const viewTab = syncState.at === null ? "__gate" : activeTab;

  return (
    <div className="flex min-h-screen bg-[#080b0e] text-zinc-100 relative">
      <DashboardSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeJobCount={activeOrdersList.length}
        activeGameCount={activeGameCount}
        maintenanceMode={globalConfig.maintenanceMode}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardNavbar
          onMenuClick={() => setSidebarOpen(true)}
          activeTab={activeTab}
          primaryActionLabel={syncState.at ? navPrimaryAction.label : undefined}
          onPrimaryAction={navPrimaryAction.handler}
          syncStatus={syncState.status}
          syncedAt={syncState.at}
          onRefresh={() => refreshData()}
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {viewTab === "__gate" && syncState.status !== "error" && (
            <div className="space-y-4" aria-busy="true" aria-label="Memuat data dashboard">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-[104px] rounded-xl bg-[#0f1418] border border-zinc-800/80 animate-pulse" />
                ))}
              </div>
              <div className="h-72 rounded-xl bg-[#0f1418] border border-zinc-800/80 animate-pulse" />
            </div>
          )}
          {viewTab === "__gate" && syncState.status === "error" && (
            <div className="bg-[#0f1418] border border-rose-500/30 rounded-xl">
              <EmptyState
                icon={<XCircle className="w-5 h-5 text-rose-400" />}
                title="Data dashboard gagal dimuat"
                desc={syncState.error || "Periksa koneksi internet lalu coba lagi."}
                action={
                  <button
                    type="button"
                    onClick={() => refreshData()}
                    className="ui-btn-primary h-9 px-4 text-xs mx-auto"
                  >
                    Coba Lagi
                  </button>
                }
              />
            </div>
          )}
          {syncState.at !== null && syncState.status === "error" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              <span>
                Gagal sinkron terbaru ({syncState.error}). Data yang tampil mungkin belum update.
              </span>
              <button
                type="button"
                onClick={() => refreshData()}
                className="font-poppins-semi underline underline-offset-2 hover:text-white"
              >
                Coba lagi
              </button>
            </div>
          )}
          {/* TAB 1: OVERVIEW */}
          {viewTab === "overview" && (
            <>
              <DashboardStats
                activeOrders={activeOrdersList.length}
                inProgressOrders={inProgressOrdersList.length}
                completedOrders={completedOrdersList.length}
                totalOrders={orders.length}
                grossRevenue={formatIDR(grossRevenueNum)}
                workerCommissionTotal={formatIDR(workerFeeNum)}
                netProfit={formatIDR(netProfitNum)}
                marginPercent={marginPercent}
              />

              {/* Ringkasan 4 Game */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {ALL_GAMES.map((gameName) => {
                  const count = products.filter(
                    (p) => p.game === gameName
                  ).length;
                  const totalSlots = products
                    .filter((p) => p.game === gameName && p.hasSlot)
                    .reduce((s, p) => s + p.stock, 0);
                  const activeGameOrders = activeOrdersList.filter(
                    (o) => o.game === gameName
                  ).length;
                  const gMode =
                    globalConfig.gameAvailability?.[gameName] || "active";
                  return (
                    <button
                      key={gameName}
                      type="button"
                      onClick={() => {
                        setProductGameFilter(gameName);
                        setProductCategoryFilter("Semua");
                        setProductSearchLocal("");
                        setActiveTab("products");
                      }}
                      className="bg-[#0f1418] border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 text-left transition-colors flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-poppins-semi text-zinc-200 truncate">
                          {gameName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              gMode === "active"
                                ? "bg-emerald-400"
                                : gMode === "unavailable"
                                ? "bg-amber-400"
                                : "bg-zinc-600"
                            }`}
                          />
                          {gMode === "active"
                            ? "Buka"
                            : gMode === "unavailable"
                            ? "Tutup"
                            : "Sembunyi"}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-poppins-semi text-white tabular-nums">
                          {count} Layanan / {totalSlots} Slot
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                          {activeGameOrders} antrian aktif
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <DashboardChart orders={orders} className="lg:col-span-2" />
                <section className="bg-[#0f1418] p-5 sm:p-6 rounded-xl border border-zinc-800/80 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-base font-poppins-semi text-zinc-100 tracking-tight">
                        Tim Penjoki Siaga
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("workers")}
                        className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
                      >
                        Kelola →
                      </button>
                    </div>
                    <div className="space-y-2">
                      {workers.length === 0 ? (
                        <div className="py-6 text-center space-y-2.5">
                          <p className="text-xs text-zinc-500">
                            Belum ada anggota penjoki terdaftar.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("workers");
                              openAddWorkerModal();
                            }}
                            className="ui-btn-secondary h-8 px-3 text-xs gap-1.5 mx-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah Penjoki</span>
                          </button>
                        </div>
                      ) : (
                        workers.slice(0, 4).map((w) => {
                        const activeJobs = orders.filter(
                          (o) =>
                            o.workerId === w.id &&
                            (o.status === "Queued" || o.status === "InProgress")
                        ).length;
                        return (
                          <div
                            key={w.id}
                            className="flex items-center justify-between py-2 border-b border-zinc-800/60 last:border-0 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-poppins-medium text-zinc-100 truncate">
                                {w.name}
                              </p>
                              <p className="text-[11px] text-zinc-500 tabular-nums">
                                {activeJobs}/{w.maxSlots} slot aktif
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-poppins-medium ${
                                w.status === "Tersedia"
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : w.status === "Sibuk"
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-400"
                              }`}
                            >
                              {w.status}
                            </span>
                          </div>
                        );
                      })
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                    <span>Kupon Promo Aktif</span>
                    <span className="font-poppins-semi text-zinc-100 tabular-nums">
                      {coupons.filter((c) => c.active).length} kode aktif
                    </span>
                  </div>
                </section>
              </div>

              {/* Antrian Joki Terbaru */}
              <section className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-poppins-semi text-zinc-100 tracking-tight">
                      Antrian & Pengerjaan Terbaru
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Ubah status langsung dari tabel atau klik Kelola untuk assign penjoki & bukti pengerjaan
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="ui-btn-secondary h-8 px-3 text-xs"
                  >
                    Semua Order →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardText className="w-5 h-5" />}
                    title="Belum ada order masuk"
                    desc="Order dari halaman toko akan muncul di sini otomatis (dicek tiap 45 detik)."
                  />
                ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-zinc-200">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500 font-poppins-medium">
                        <th className="py-3 px-2">Invoice</th>
                        <th className="py-3 px-2">Pelanggan & Layanan</th>
                        <th className="py-3 px-2">Penjoki</th>
                        <th className="py-3 px-2">Bukti & Target</th>
                        <th className="py-3 px-2">Status</th>
                        <th className="py-3 px-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {orders.slice(0, 5).map((ord) => (
                        <tr
                          key={ord.id}
                          className="hover:bg-zinc-900/50 transition-colors"
                        >
                          <td className="py-3 px-2 font-poppins-semi text-zinc-100 tabular-nums">
                            {ord.id}
                          </td>
                          <td className="py-3 px-2">
                            <p className="font-poppins-medium text-zinc-100">
                              {ord.customer} — {ord.item}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {ord.game}
                              {ord.uid &&
                              ord.uid !== "-" &&
                              ord.uid !== "Koordinasi WA"
                                ? ` / UID ${ord.uid} (${ord.server})`
                                : " / Koordinasi WA"}
                            </p>
                          </td>
                          <td className="py-3 px-2 text-xs text-zinc-300">
                            {ord.workerName || (
                              <span className="text-zinc-500 italic">
                                Belum ditugaskan
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-xs text-zinc-400">
                            <p className="text-zinc-200">
                              {ord.deadline || "Sesuai estimasi"}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {ord.proofImages?.length
                                ? `${ord.proofImages.length} bukti terlampir`
                                : "Belum ada bukti"}
                            </p>
                          </td>
                          <td className="py-3 px-2">
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                handleQuickOrderStatusChange(
                                  ord.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className={`h-7 px-2 rounded-md border text-xs font-poppins-medium focus:outline-none cursor-pointer ${
                                ord.status === "Completed"
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                                  : ord.status === "InProgress"
                                  ? "bg-sky-500/10 border-sky-500/30 text-sky-300"
                                  : ord.status === "Queued"
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                  : ord.status === "Cancelled"
                                  ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                                  : "bg-zinc-900 border-zinc-700 text-zinc-300"
                              }`}
                            >
                              <option value="WaitingPayment" className="bg-zinc-950 text-zinc-200">
                                Menunggu Bayar
                              </option>
                              <option value="Queued" className="bg-zinc-950 text-zinc-200">
                                Antrian
                              </option>
                              <option value="InProgress" className="bg-zinc-950 text-zinc-200">
                                Dikerjakan
                              </option>
                              <option value="Completed" className="bg-zinc-950 text-zinc-200">
                                Selesai
                              </option>
                              <option value="Cancelled" className="bg-zinc-950 text-zinc-200">
                                Batal
                              </option>
                            </select>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => openManageOrderModal(ord)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 text-xs font-poppins-medium transition-colors"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>Kelola</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                )}
              </section>
            </>
          )}

          {/* TAB 2: ORDER & ANTRIAN JOKI */}
          {viewTab === "orders" && (
            <section className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-5 space-y-4">
              {/* Bar Filter Rapi 1 Baris */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <MagnifyingGlass className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari invoice, nomor WA, nama pelanggan, penjoki..."
                    className="w-full h-9 pl-9 pr-3 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={orderGameFilter}
                    onChange={(e) => setOrderGameFilter(e.target.value)}
                    className="px-3 h-9 rounded-md text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="Semua">Semua Game</option>
                    {ALL_GAMES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="px-3 h-9 rounded-md text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="Semua">Semua Status ({orders.length})</option>
                    <option value="WaitingPayment">Menunggu Bayar</option>
                    <option value="Queued">Antrian</option>
                    <option value="InProgress">Dikerjakan</option>
                    <option value="Completed">Selesai</option>
                    <option value="Cancelled">Batal</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="ui-btn-secondary h-9 px-3 text-xs gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <EmptyState
                  icon={<MagnifyingGlass className="w-5 h-5" />}
                  title={orders.length === 0 ? "Belum ada order" : "Tidak ada order yang cocok"}
                  desc={
                    orders.length === 0
                      ? "Order baru dari toko akan muncul di sini otomatis."
                      : "Coba ubah kata kunci atau filter game/status."
                  }
                  action={
                    orders.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setOrderGameFilter("Semua");
                          setOrderStatusFilter("Semua");
                        }}
                        className="ui-btn-secondary h-8 px-3 text-xs mx-auto"
                      >
                        Reset Filter
                      </button>
                    ) : undefined
                  }
                />
              ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-zinc-200">
                  <thead>
                    <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500 font-poppins-medium">
                      <th className="py-3 px-2">Invoice</th>
                      <th className="py-3 px-2">Pelanggan & Akses</th>
                      <th className="py-3 px-2">Layanan</th>
                      <th className="py-3 px-2">Penjoki</th>
                      <th className="py-3 px-2">Nominal</th>
                      <th className="py-3 px-2">Status Cepat</th>
                      <th className="py-3 px-2 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {filteredOrders.map((ord) => (
                      <tr
                        key={ord.id}
                        className="hover:bg-zinc-900/40 transition-colors"
                      >
                        <td className="py-3.5 px-2 whitespace-nowrap">
                          <p className="font-poppins-semi text-zinc-100 tabular-nums text-xs">
                            {ord.id}
                          </p>
                          <p className="text-[11px] text-zinc-500">{ord.date}</p>
                        </td>
                        <td className="py-3.5 px-2">
                          <p className="font-poppins-medium text-zinc-100 text-sm">
                            {ord.customer}
                          </p>
                          {ord.uid &&
                          ord.uid !== "-" &&
                          ord.uid !== "Koordinasi WA" ? (
                            <p className="text-xs text-zinc-400 tabular-nums">
                              UID {ord.uid} ({ord.server})
                            </p>
                          ) : (
                            <p className="text-xs text-zinc-500">
                              Koordinasi Akun via WA
                            </p>
                          )}
                          {ord.loginMethod &&
                            ord.loginMethod !== "Koordinasi WA" && (
                              <p className="text-[11px] text-zinc-500">
                                {ord.loginMethod} / {ord.safePlayHours || "Bebas"}
                              </p>
                            )}
                          {ord.customerWhatsapp && (
                            <p className="text-[11px] text-emerald-400/90 tabular-nums mt-0.5">
                              WA: +{ord.customerWhatsapp}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-2 max-w-[230px]">
                          <p className="text-zinc-100 font-poppins-medium truncate">
                            {ord.item}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {ord.game}
                            {ord.proofImages?.length
                              ? ` (${ord.proofImages.length} bukti)`
                              : ""}
                          </p>
                        </td>
                        <td className="py-3.5 px-2 text-xs whitespace-nowrap">
                          {ord.workerName ? (
                            <div>
                              <p className="text-zinc-200 font-poppins-medium">
                                {ord.workerName}
                              </p>
                              {typeof ord.workerCommission === "number" && (
                                <p className="text-[11px] text-zinc-500 tabular-nums">
                                  Komisi {formatIDR(ord.workerCommission)}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-zinc-500">Belum ditugaskan</span>
                          )}
                        </td>
                        <td className="py-3.5 px-2 font-poppins-semi text-zinc-100 tabular-nums whitespace-nowrap text-xs sm:text-sm">
                          {formatIDR(ord.amount)}
                        </td>
                        <td className="py-3.5 px-2 whitespace-nowrap">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleQuickOrderStatusChange(
                                ord.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className={`h-8 px-2.5 rounded-md border text-xs font-poppins-medium focus:outline-none cursor-pointer ${
                              ord.status === "Completed"
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                : ord.status === "InProgress"
                                ? "bg-sky-500/10 border-sky-500/30 text-sky-300"
                                : ord.status === "Queued"
                                ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                : ord.status === "Cancelled"
                                ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                                : "bg-zinc-900 border-zinc-800 text-zinc-300"
                            }`}
                          >
                            <option value="WaitingPayment" className="bg-zinc-950 text-zinc-200">
                              Menunggu Bayar
                            </option>
                            <option value="Queued" className="bg-zinc-950 text-zinc-200">
                              Antrian
                            </option>
                            <option value="InProgress" className="bg-zinc-950 text-zinc-200">
                              Dikerjakan
                            </option>
                            <option value="Completed" className="bg-zinc-950 text-zinc-200">
                              Selesai
                            </option>
                            <option value="Cancelled" className="bg-zinc-950 text-zinc-200">
                              Batal
                            </option>
                          </select>
                        </td>
                        <td className="py-3.5 px-2 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {ord.customerWhatsapp && (
                              <a
                                href={`https://wa.me/${ord.customerWhatsapp}?text=${encodeURIComponent(
                                  `Halo ${ord.customer}, update order *${ord.id}* (${ord.item}):\nStatus: *${STATUS_LABEL[ord.status]}*\n${ord.progressNote ? `Catatan: ${ord.progressNote}\n` : ""}Cek progres & bukti di sini: ${typeof window !== "undefined" ? window.location.origin : ""}/cek-order?id=${encodeURIComponent(ord.id)}`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Kirim update progres 1-klik ke WhatsApp Pembeli"
                                className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/25 text-emerald-400 transition-colors"
                              >
                                <WhatsappLogo className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openManageOrderModal(ord)}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 text-xs font-poppins-medium transition-colors"
                            >
                              <span>Kelola</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
            </section>
          )}

          {/* TAB 3: TIM PENJOKI & KOMISI */}
          {viewTab === "workers" && (
            <section className="space-y-4">
              <div className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-poppins-semi text-zinc-100">
                    Tim Penjoki & Pembagian Komisi
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                    {workers.length} anggota terdaftar ·{" "}
                    {workers.filter((w) => w.status === "Tersedia").length} siap
                    menerima order
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddWorkerModal}
                  className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Penjoki</span>
                </button>
              </div>

              {workers.length === 0 ? (
                <div className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
                    <UsersThree className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-poppins-semi text-zinc-100">
                      Belum Ada Anggota Tim Penjoki
                    </h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      Tambahkan penjoki agar Anda dapat menugaskan order dan menghitung pembagian komisi secara otomatis.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddWorkerModal}
                    className="ui-btn-primary h-9 px-4 text-xs gap-1.5 mx-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Penjoki Pertama</span>
                  </button>
                </div>
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {workers.map((w) => {
                  const activeJobs = orders.filter(
                    (o) =>
                      o.workerId === w.id &&
                      (o.status === "Queued" || o.status === "InProgress")
                  ).length;
                  const doneOrders = orders.filter(
                    (o) => o.workerId === w.id && o.status === "Completed"
                  );
                  const totalEarned = doneOrders.reduce(
                    (sum, o) => sum + (o.workerCommission ?? 0),
                    0
                  );

                  return (
                    <div
                      key={w.id}
                      className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-poppins-semi text-white">
                              {w.name}
                            </h3>
                            <p className="text-xs text-zinc-500">{w.handle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCycleWorkerStatus(w)}
                            title="Klik untuk ganti status"
                            className={`px-2.5 py-0.5 rounded border text-xs font-poppins-medium transition-colors ${
                              w.status === "Tersedia"
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                : w.status === "Sibuk"
                                ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                : "bg-zinc-900 border-zinc-700 text-zinc-400"
                            }`}
                          >
                            {w.status}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {w.games.map((g) => (
                            <span
                              key={g}
                              className="text-[11px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-poppins-medium"
                            >
                              {g}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-xs">
                          <div className="bg-zinc-950/80 border border-zinc-800/70 rounded-md p-2.5">
                            <p className="text-[11px] text-zinc-500">Beban</p>
                            <p className="font-poppins-semi text-zinc-100 tabular-nums mt-0.5">
                              {activeJobs} / {w.maxSlots}
                            </p>
                          </div>
                          <div className="bg-zinc-950/80 border border-zinc-800/70 rounded-md p-2.5">
                            <p className="text-[11px] text-zinc-500">Komisi</p>
                            <p className="font-poppins-semi text-zinc-100 tabular-nums mt-0.5">
                              {w.commissionRate}%
                            </p>
                          </div>
                          <div className="bg-zinc-950/80 border border-zinc-800/70 rounded-md p-2.5">
                            <p className="text-[11px] text-zinc-500">Selesai</p>
                            <p className="font-poppins-semi text-zinc-100 tabular-nums mt-0.5">
                              {doneOrders.length} order
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs bg-zinc-950/80 border border-zinc-800/70 rounded-md px-3 py-2">
                          <span className="text-zinc-400">Total Fee Selesai</span>
                          <span className="font-poppins-semi text-white tabular-nums">
                            {formatIDR(totalEarned)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800/70">
                        <button
                          type="button"
                          onClick={() => openEditWorkerModal(w)}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 text-xs font-poppins-medium transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDeleteWorker(w)}
                          className="p-2 h-8 w-8 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-500 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
                          title="Hapus penjoki"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </section>
          )}

          {/* TAB 4: LAYANAN & SLOT JOKI */}
          {viewTab === "products" && (
            <div className="space-y-4">
              {/* Status etalase per game */}
              <div className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                  <span className="text-sm font-poppins-semi text-zinc-100">
                    Status Etalase per Game
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Buka = normal · Tutup = tampil abu-abu · Sembunyi = hilang dari toko
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  {ALL_GAMES.map((game) => {
                    const currentMode: GameAvailabilityMode =
                      globalConfig.gameAvailability?.[game] ||
                      defaultGameAvailability[game] ||
                      "active";
                    const svcCount = products.filter((p) => p.game === game).length;
                    return (
                      <div
                        key={game}
                        className="rounded-lg bg-zinc-950/80 border border-zinc-800/80 p-3 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-poppins-semi text-zinc-100 truncate">
                            {game}
                          </span>
                          <span className="text-[11px] text-zinc-500 tabular-nums flex-shrink-0">
                            {svcCount} layanan
                          </span>
                        </div>
                        <div
                          role="radiogroup"
                          aria-label={`Status etalase ${game}`}
                          className="grid grid-cols-3 gap-1"
                        >
                          {AVAILABILITY_MODES.map((m) => {
                            const on = currentMode === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => handleGameModeChange(game, m.id)}
                                className={`h-7 rounded-md border text-[11px] font-poppins-medium transition-colors ${
                                  on
                                    ? m.on
                                    : "border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700"
                                }`}
                              >
                                {m.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Kontainer Katalog Layanan */}
              <section className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-4 sm:p-5 space-y-4">
                {/* Toolbar Filter 1 Baris Tenang */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-950 border border-zinc-800 w-fit">
                    {gameList.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setProductGameFilter(g);
                          setProductCategoryFilter("Semua");
                        }}
                        className={`px-3 h-8 rounded-md text-xs font-poppins-medium transition-colors ${
                          productGameFilter === g
                            ? "bg-zinc-800 text-white"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <select
                      value={productCategoryFilter}
                      onChange={(e) => setProductCategoryFilter(e.target.value)}
                      className="h-9 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                    >
                      {productFilterCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat === "Semua" ? `Semua Kategori (${filteredProducts.length})` : cat}
                        </option>
                      ))}
                    </select>

                    <div className="relative w-full sm:w-56">
                      <MagnifyingGlass className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={productSearchLocal}
                        onChange={(e) => setProductSearchLocal(e.target.value)}
                        placeholder="Cari layanan..."
                        className="w-full h-9 pl-8 pr-3 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                      />
                    </div>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <EmptyState
                    icon={<Gamepad2 className="w-5 h-5" />}
                    title="Tidak ada layanan yang cocok"
                    desc="Ubah filter game/kategori atau kata kunci pencarian."
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setProductGameFilter("Semua");
                          setProductCategoryFilter("Semua");
                          setProductSearchLocal("");
                        }}
                        className="ui-btn-secondary h-8 px-3 text-xs mx-auto"
                      >
                        Reset Filter
                      </button>
                    }
                  />
                ) : (
                <div className="rounded-lg border border-zinc-800/80 divide-y divide-zinc-800/70 overflow-hidden">
                  {filteredProducts.map((prod) => {
                    const prodMode: GameAvailabilityMode =
                      prod.availabilityMode ||
                      (prod.active === false ? "hidden" : "active");
                    const containImg =
                      prod.image.includes("/images/materials/") ||
                      prod.image.includes("/images/emblems") ||
                      prod.image.includes("/images/items") ||
                      prod.image.includes("/images/sn-mark.png");
                    return (
                      <div
                        key={prod.id}
                        className={`flex flex-col lg:flex-row lg:items-center gap-3 px-3.5 py-3 bg-zinc-950/40 hover:bg-zinc-900/40 transition-colors ${
                          prodMode === "hidden" ? "opacity-60" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <AppImage
                            src={prod.image}
                            alt={prod.name}
                            width={40}
                            height={40}
                            sizes="40px"
                            className={`w-10 h-10 rounded-md border border-zinc-800 flex-shrink-0 bg-zinc-900 ${
                              containImg ? "object-contain p-1" : "object-cover"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-poppins-medium text-zinc-100 truncate">
                              {prod.name}
                            </h3>
                            <p className="text-xs text-zinc-500 truncate">
                              {prod.game} · {prod.category}
                              {(prod.hasEstimatedTime ?? true) && prod.estimatedTime
                                ? ` · ${prod.estimatedTime}`
                                : ""}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0 lg:w-36">
                            <p className="text-sm font-poppins-semi text-white tabular-nums">
                              {prod.variants && prod.variants.length > 0 ? "Mulai " : ""}
                              {formatIDR(prod.price)}
                              {prod.pricingMode === "per_unit"
                                ? `/${prod.unitLabel || "Item"}`
                                : ""}
                            </p>
                            <p className="text-[11px] text-zinc-500 tabular-nums">
                              {prod.variants && prod.variants.length > 0
                                ? `${prod.variants.length} opsi`
                                : "Harga tetap"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 lg:flex-nowrap">
                          <div className="w-[116px] flex-shrink-0">
                            {prod.hasSlot ? (
                              <div className="flex items-center gap-1 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(prod, -1)}
                                  disabled={prod.stock <= 0}
                                  aria-label={`Kurangi slot ${prod.name}`}
                                  className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-300 disabled:opacity-40"
                                >
                                  −
                                </button>
                                <span
                                  className={`flex-1 text-center font-poppins-medium tabular-nums ${
                                    prod.stock === 0 ? "text-rose-400" : "text-zinc-200"
                                  }`}
                                >
                                  {prod.stock === 0 ? "Penuh" : `${prod.stock} slot`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(prod, 1)}
                                  aria-label={`Tambah slot ${prod.name}`}
                                  className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-300"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-zinc-500 whitespace-nowrap">
                                Tanpa batas slot
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={prodMode}
                              onChange={(e) =>
                                handleChangeProductAvailability(
                                  prod,
                                  e.target.value as GameAvailabilityMode
                                )
                              }
                              aria-label={`Status ${prod.name}`}
                              className={`h-8 w-[104px] px-2 rounded-md border text-[11px] font-poppins-medium focus:outline-none cursor-pointer transition-colors ${
                                prodMode === "active"
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : prodMode === "unavailable"
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                  : "bg-zinc-900 border-zinc-700 text-zinc-400"
                              }`}
                            >
                              <option value="active" className="bg-zinc-950 text-zinc-100">
                                Buka
                              </option>
                              <option value="unavailable" className="bg-zinc-950 text-zinc-100">
                                Tutup
                              </option>
                              <option value="hidden" className="bg-zinc-950 text-zinc-100">
                                Sembunyi
                              </option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleTogglePopular(prod)}
                              aria-pressed={Boolean(prod.popular)}
                              title={prod.popular ? "Hapus label populer" : "Tandai populer"}
                              className={`h-8 w-8 rounded-md border flex items-center justify-center transition-colors ${
                                prod.popular
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-200"
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" weight={prod.popular ? "fill" : "regular"} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(prod)}
                              className="h-8 px-3 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 text-xs font-poppins-medium transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDuplicateModal(prod)}
                              title="Duplikat layanan"
                              aria-label={`Duplikat ${prod.name}`}
                              className="h-8 w-8 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 flex items-center justify-center transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteProduct(prod)}
                              title="Hapus layanan"
                              aria-label={`Hapus ${prod.name}`}
                              className="h-8 w-8 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-500 text-zinc-500 hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 5: BANNER CAROUSEL */}
          {viewTab === "banners" && (
            <section className="space-y-4">
              <div className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-poppins-semi text-zinc-100">Slide Banner Beranda</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {banners.length} slide aktif · tautkan ke produk agar harga & tombol beli selalu sesuai katalog
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddBannerModal}
                  className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Banner</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => {
                  const linked = b.productId
                    ? products.find((p) => p.id === b.productId)
                    : undefined;
                  const shownPrice = linked ? lowestPriceOf(linked) : b.price;
                  return (
                  <div
                    key={b.id}
                    className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-40 aspect-video rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 relative">
                      <AppImage
                        src={b.bannerImage || b.productImage}
                        alt={b.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 160px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-poppins-medium">
                            {b.tag}
                          </span>
                          <span className="text-[11px] text-zinc-500">{b.game}</span>
                        </div>
                        <h3 className="text-sm font-poppins-semi text-white truncate">
                          {b.name}
                        </h3>
                        <p className="text-xs text-zinc-400 line-clamp-2">{b.subtitle}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs">
                          <span className="font-poppins-semi text-zinc-100 tabular-nums">
                            {shownPrice > 0 ? formatIDR(shownPrice) : "Tanpa harga"}
                          </span>
                          <span
                            className={`truncate ${
                              linked
                                ? "text-brand"
                                : b.productId
                                ? "text-amber-300"
                                : "text-zinc-500"
                            }`}
                          >
                            {linked
                              ? `→ ${linked.name}`
                              : b.productId
                              ? "Produk tertaut sudah dihapus, pilih ulang"
                              : "Slide event (tombol Lihat Katalog)"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
                        <button
                          type="button"
                          onClick={() => openEditBannerModal(b)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 text-xs font-poppins-medium transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={banners.length <= 1}
                          title={banners.length <= 1 ? "Minimal 1 banner harus tersisa" : "Hapus banner"}
                          onClick={() => requestDeleteBanner(b)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-rose-500/10 disabled:hover:text-rose-400 text-xs font-poppins-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 6: KUPON & VOUCHER */}
          {viewTab === "coupons" && (
            <section className="space-y-4">
              <div className="bg-[#0f1418] border border-zinc-800/80 rounded-xl overflow-hidden">
                <div className="px-4 py-3.5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-poppins-semi text-zinc-100">Kode Kupon</h2>
                    <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                      {coupons.length} kupon · {coupons.filter((c) => c.active).length} aktif · klik status untuk menyalakan/mematikan
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddCouponModal}
                    className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kupon</span>
                  </button>
                </div>
                {coupons.length === 0 ? (
                  <EmptyState
                    icon={<Ticket className="w-5 h-5" />}
                    title="Belum ada kupon"
                    desc="Buat kode diskon untuk promo atau pelanggan setia."
                  />
                ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-zinc-200">
                    <thead className="bg-zinc-900/70 text-xs uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                      <tr>
                        <th className="py-3.5 px-4">Kode Kupon</th>
                        <th className="py-3.5 px-4">Potongan</th>
                        <th className="py-3.5 px-4">Min. Order</th>
                        <th className="py-3.5 px-4">Kuota</th>
                        <th className="py-3.5 px-4">Kedaluwarsa</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {coupons.map((c) => {
                        const isFull = c.usedCount >= c.quota;
                        return (
                          <tr key={c.code} className="hover:bg-zinc-900/40">
                            <td className="py-3.5 px-4">
                              <p className="font-mono font-semibold text-zinc-100 tracking-wider">
                                {c.code}
                              </p>
                              <p className="text-xs text-zinc-400">{c.title}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs font-poppins-semi tabular-nums">
                                {c.type === "percent"
                                  ? `${c.value}%`
                                  : formatIDR(c.value)}
                              </span>
                              {c.type === "percent" && c.maxDiscount && (
                                <p className="text-[11px] text-zinc-500 mt-0.5">
                                  Maks. {formatIDR(c.maxDiscount)}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                              {c.minSubtotal > 0
                                ? formatIDR(c.minSubtotal)
                                : "Tanpa min."}
                            </td>
                            <td className="py-3.5 px-4 tabular-nums">
                              <span
                                className={`text-xs font-poppins-medium ${
                                  isFull ? "text-rose-400" : "text-zinc-200"
                                }`}
                              >
                                {c.usedCount} / {c.quota}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs tabular-nums">
                              <span
                                className={
                                  c.expiresAt < new Date().toISOString().slice(0, 10)
                                    ? "text-rose-400"
                                    : "text-zinc-400"
                                }
                              >
                                {c.expiresAt}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => handleToggleCouponActive(c)}
                                aria-pressed={c.active}
                                title="Klik untuk menyalakan/mematikan"
                                className={`px-2.5 py-0.5 rounded border text-xs font-poppins-medium transition-colors ${
                                  c.active
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                    : "bg-zinc-900 border-zinc-700 text-zinc-400"
                                }`}
                              >
                                {c.active ? "Aktif" : "Nonaktif"}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditCouponModal(c)}
                                  className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-100 hover:text-zinc-950"
                                  title="Edit kupon"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestDeleteCoupon(c)}
                                  className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-rose-400 hover:bg-rose-600 hover:text-white"
                                  title="Hapus kupon"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                )}
              </div>
            </section>
          )}

          {/* TAB 9: PENGATURAN */}
          {viewTab === "settings" && (
            <section className="bg-[#0f1418] border border-zinc-800/80 rounded-xl p-5 sm:p-6 max-w-2xl">
              <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-1">
                Pengaturan Layanan Jasa Joki
              </h2>
              <p className="text-xs text-zinc-400 mb-5">
                Perubahan langsung diterapkan ke halaman Katalog, Checkout WhatsApp, & hitungan komisi penjoki
              </p>

              <form onSubmit={handleSaveSettings} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Nama Brand Jasa Joki
                  </label>
                  <input
                    type="text"
                    value={storeConfig.storeName}
                    onChange={(e) =>
                      editStoreConfig({
                        ...storeConfig,
                        storeName: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      WhatsApp Admin
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="6285xxxxxxxxx"
                      value={storeConfig.waNumber}
                      onChange={(e) =>
                        editStoreConfig({
                          ...storeConfig,
                          waNumber: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Diskon Promo (Rp)
                    </label>
                    <input
                      type="number"
                      value={storeConfig.promoDiscount}
                      onChange={(e) =>
                        editStoreConfig({
                          ...storeConfig,
                          promoDiscount: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Komisi Penjoki Default (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={storeConfig.defaultWorkerCommission}
                      onChange={(e) =>
                        editStoreConfig({
                          ...storeConfig,
                          defaultWorkerCommission: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Isi 0% jika dikerjakan sendiri (Owner).
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Link Testimoni Facebook
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.facebook.com/..."
                    value={storeConfig.facebookUrl || ""}
                    onChange={(e) =>
                      editStoreConfig({
                        ...storeConfig,
                        facebookUrl: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Digunakan pada tombol Testimoni Facebook di halaman utama & footer toko.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Pengumuman Banner Atas
                  </label>
                  <textarea
                    rows={2}
                    value={storeConfig.announcement}
                    onChange={(e) =>
                      editStoreConfig({
                        ...storeConfig,
                        announcement: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-zinc-500 resize-y"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div>
                    <p className="font-poppins-medium text-zinc-100 text-sm">
                      Tutup Slot Sementara (Maintenance)
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Tutup order baru sementara saat patch game atau antrian penuh
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={storeConfig.maintenanceMode}
                    onClick={() =>
                      editStoreConfig({
                        ...storeConfig,
                        maintenanceMode: !storeConfig.maintenanceMode,
                      })
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                      storeConfig.maintenanceMode ? "bg-emerald-500" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                        storeConfig.maintenanceMode
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="ui-btn-primary px-6 gap-2 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingSettings ? "Menyimpan..." : "Simpan Pengaturan"}</span>
                  </button>
                  {settingsDirty && !savingSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsDirty(false);
                        setStoreConfig(globalConfig);
                      }}
                      className="ui-btn-secondary px-4"
                    >
                      Batalkan Perubahan
                    </button>
                  )}
                  {settingsDirty && !savedNotice && (
                    <span className="text-xs text-amber-300">Ada perubahan yang belum disimpan</span>
                  )}
                  {savedNotice && (
                    <span className="text-xs text-emerald-400 font-poppins-medium">
                      Pengaturan tersimpan & aktif!
                    </span>
                  )}
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* MODAL KELOLA ORDER JOKI (Status, Penjoki, Catatan + Side Panel Preview /cek-order) */}
      {managingOrder && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setManagingOrder(null)}
        >
          <div
            className="flex flex-col lg:flex-row items-stretch justify-center gap-4 w-full max-w-5xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#10151a] border border-zinc-800 rounded-xl p-6 flex-1 min-w-0 max-h-[90vh] overflow-y-auto shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <p className="text-xs font-poppins-semi text-brand tabular-nums">
                  {managingOrder.id} — {managingOrder.game}
                </p>
                <h3 className="text-lg font-poppins-semi text-white mt-0.5">
                  {managingOrder.item}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Pelanggan: {managingOrder.customer}
                  {managingOrder.uid &&
                  managingOrder.uid !== "-" &&
                  managingOrder.uid !== "Koordinasi WA"
                    ? ` / UID ${managingOrder.uid} (${managingOrder.server})`
                    : " / Koordinasi Akun via WA"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingOrder(null)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Kontak WA & Catatan Pesanan Pelanggan */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500">Koordinasi Akun</span>
                <span className="text-zinc-100 font-poppins-medium">
                  {!managingOrder.loginMethod ||
                  managingOrder.loginMethod === "Koordinasi WA"
                    ? "Langsung via WhatsApp Resmi"
                    : `${managingOrder.loginMethod} (${managingOrder.safePlayHours || "Bebas"})`}
                </span>
              </div>
              {managingOrder.customerWhatsapp && (
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">WhatsApp Pembeli</span>
                  <span className="text-emerald-400 font-poppins-medium tabular-nums">
                    +{managingOrder.customerWhatsapp}
                  </span>
                </div>
              )}
              <div className="pt-1.5 border-t border-zinc-800/80">
                <span className="text-zinc-500 block mb-0.5">
                  Catatan Pesanan Pelanggan:
                </span>
                <p className="text-zinc-200 leading-relaxed">
                  {managingOrder.requestNotes || "Tidak ada catatan khusus."}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSaveOrderManagement}
              className="space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                    Tahap Status Order
                  </label>
                  <select
                    value={orderEditForm.status}
                    onChange={(e) => {
                      const next = e.target.value as OrderStatus;
                      setOrderEditForm((prev) => ({
                        ...prev,
                        status: next,
                      }));
                    }}
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="WaitingPayment">Menunggu Pembayaran</option>
                    <option value="Queued">Masuk Antrian (Queue)</option>
                    <option value="InProgress">Sedang Dikerjakan</option>
                    <option value="Completed">Selesai (Completed)</option>
                    <option value="Cancelled">Dibatalkan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                    Assign Penjoki (Worker)
                  </label>
                  <select
                    value={orderEditForm.workerId}
                    onChange={(e) =>
                      setOrderEditForm({
                        ...orderEditForm,
                        workerId: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="">— Belum Ditugaskan —</option>
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.commissionRate}% / {w.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Kalkulator Komisi Otomatis */}
              <div className="grid grid-cols-3 gap-2.5 text-xs bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                <div>
                  <p className="text-zinc-500">Nominal Order</p>
                  <p className="font-poppins-semi text-white tabular-nums mt-0.5">
                    {formatIDR(managingOrder.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">
                    Fee Penjoki{" "}
                    {selectedModalWorker
                      ? `(${selectedModalWorker.commissionRate}%)`
                      : ""}
                  </p>
                  <p className="font-poppins-semi text-amber-400 tabular-nums mt-0.5">
                    {formatIDR(modalPreviewCommission)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Profit Bersih Toko</p>
                  <p className="font-poppins-semi text-emerald-400 tabular-nums mt-0.5">
                    {formatIDR(modalPreviewProfit)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                    Estimasi / Target Selesai
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Hari ke-12 / 30 atau Est. 3 Jam"
                    value={orderEditForm.deadline}
                    onChange={(e) =>
                      setOrderEditForm({
                        ...orderEditForm,
                        deadline: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                    Upload Bukti Screenshot (Before–After)
                  </label>
                  <label className="ui-btn-secondary h-10 w-full text-xs gap-2 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Tambah Screenshot Bukti</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {orderEditForm.proofImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {orderEditForm.proofImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 aspect-video group"
                    >
                      <AppImage
                        src={img}
                        alt={`Bukti ${idx + 1}`}
                        fill
                        sizes="180px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: "Hapus Foto Bukti?",
                            description: `Foto bukti screenshot #${idx + 1} akan dihapus dari lampiran pesanan ini.`,
                            confirmLabel: "Ya, Hapus Bukti",
                            onConfirm: () => {
                              setOrderEditForm((prev) => ({
                                ...prev,
                                proofImages: prev.proofImages.filter(
                                  (_, i) => i !== idx
                                ),
                              }));
                            },
                          })
                        }
                        className="absolute top-1 right-1 p-1 rounded bg-black/75 text-zinc-200 hover:text-rose-400"
                        aria-label="Hapus bukti"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                  Catatan Progres Harian (Tampil di Profil Pelanggan)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Abyss Floor 9–11 clear, sedang lanjut Floor 12..."
                  value={orderEditForm.progressNote}
                  onChange={(e) =>
                    setOrderEditForm({
                      ...orderEditForm,
                      progressNote: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {/* Aksi Cepat Komunikasi WA & Link Tracking */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {managingOrder.customerWhatsapp && (
                  <a
                    href={`https://wa.me/${managingOrder.customerWhatsapp}?text=${encodeURIComponent(
                      `Halo ${managingOrder.customer}, update order *${managingOrder.id}* (${managingOrder.item}):\nStatus: *${STATUS_LABEL[orderEditForm.status]}*\n${orderEditForm.progressNote ? `Catatan: ${orderEditForm.progressNote}\n` : ""}Cek progres & bukti di sini: ${typeof window !== "undefined" ? window.location.origin : ""}/cek-order?id=${encodeURIComponent(managingOrder.id)}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3 rounded-md bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 text-xs font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <WhatsappLogo className="w-4 h-4" />
                    <span>Kirim Update ke WA Pembeli</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyTrackingLink(managingOrder.id)}
                  className="ui-btn-secondary h-9 px-3 text-xs gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Link Tracking</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => requestDeleteOrder(managingOrder)}
                  className="h-10 px-3.5 rounded-md bg-rose-500/10 border border-rose-500/30 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Order</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setManagingOrder(null)}
                    className="ui-btn-secondary px-4"
                  >
                    Batal
                  </button>
                  <button type="submit" className="ui-btn-primary px-5">
                    Simpan Update Joki
                  </button>
                </div>
              </div>
            </form>
          </div>

          <OrderNotesSidePanel
            order={managingOrder}
            status={orderEditForm.status}
            workerName={selectedModalWorker?.name || managingOrder.workerName || ""}
            deadline={orderEditForm.deadline}
            progressNote={orderEditForm.progressNote}
            onChangeNote={(val) =>
              setOrderEditForm((prev) => ({ ...prev, progressNote: val }))
            }
          />
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT PENJOKI */}
      {showWorkerModal && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowWorkerModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10151a] border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl"
          >
            <h3 className="text-lg font-poppins-semi text-zinc-100 mb-4">
              {editingWorkerId !== null
                ? "Edit Data Penjoki"
                : "Tambah Penjoki Baru"}
            </h3>
            <form onSubmit={handleSaveWorker} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Nama Penjoki
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dimas Teyvat"
                  value={workerForm.name}
                  onChange={(e) =>
                    setWorkerForm({ ...workerForm, name: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Handle WA / Discord
                </label>
                <input
                  type="text"
                  placeholder="@dimas_joki"
                  value={workerForm.handle}
                  onChange={(e) =>
                    setWorkerForm({ ...workerForm, handle: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Spesialisasi Game
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_GAMES.map((g) => {
                    const checked = workerForm.games.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleToggleWorkerGame(g)}
                        className={`px-3 py-1.5 rounded-md text-xs border font-poppins-medium transition-colors ${
                          checked
                            ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
                            : "bg-zinc-950 border-zinc-800 text-zinc-400"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Komisi (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={workerForm.commissionRate}
                    onChange={(e) =>
                      setWorkerForm({
                        ...workerForm,
                        commissionRate: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Max Slot
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={workerForm.maxSlots}
                    onChange={(e) =>
                      setWorkerForm({ ...workerForm, maxSlots: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Status
                  </label>
                  <select
                    value={workerForm.status}
                    onChange={(e) =>
                      setWorkerForm({
                        ...workerForm,
                        status: e.target.value as JokiWorker["status"],
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="Tersedia">Tersedia</option>
                    <option value="Sibuk">Sibuk</option>
                    <option value="Libur">Libur</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowWorkerModal(false)}
                  className="ui-btn-secondary px-4"
                >
                  Batal
                </button>
                <button type="submit" className="ui-btn-primary px-5">
                  Simpan Penjoki
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT LAYANAN JOKI + PANEL EDITOR CATATAN & PREVIEW DI SAMPING */}
      {showProductModal && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowProductModal(false)}
        >
          <div
            className="flex flex-col lg:flex-row items-stretch justify-center gap-4 w-full max-w-5xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#10151a] border border-zinc-800 rounded-xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between gap-3 flex-none bg-zinc-950/60">
                <div>
                  <h3 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
                    {editingProductId !== null
                      ? "Edit Layanan Joki"
                      : "Tambah Layanan Joki Baru"}
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Klik tombol Catatan / Checklist di varian untuk membuka editor lega & live preview di samping.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
                  aria-label="Tutup modal layanan"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form
                id="product-editor-form"
                onSubmit={handleSaveProduct}
                className="p-6 overflow-y-auto space-y-3.5 text-sm flex-1"
              >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Pilih Game
                  </label>
                  <select
                    value={productForm.game}
                    onChange={(e) => {
                      const nextGame = e.target.value as ManagedProduct["game"];
                      const validCats = (
                        gameCategoriesMap[nextGame] || []
                      ).filter(
                        (c) => c !== "Semua Layanan" && c !== "Semua Item"
                      );
                      setProductForm({
                        ...productForm,
                        game: nextGame,
                        category: validCats[0] || "Rawat Akun",
                      });
                    }}
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {ALL_GAMES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Kategori Joki
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {availableCategoriesForGame.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Nama Layanan Joki
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rawat Akun Bulanan (30 Hari)"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {/* Mode Harga: Tetap / Varian / Per-Satuan */}
              <div className="space-y-2.5">
                <label className="block text-xs text-zinc-400">
                  Mode Harga Layanan
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-zinc-950 border border-zinc-800">
                  {(
                    [
                      { id: "fixed", label: "Harga Tetap" },
                      { id: "variants", label: "Varian / Act" },
                      { id: "per_unit", label: "Per Satuan" },
                    ] as Array<{ id: ProductPricingMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        setProductForm((prev) => ({
                          ...prev,
                          pricingMode: mode.id,
                          variants:
                            mode.id !== "fixed" && prev.variants.length === 0
                              ? [
                                  {
                                    id: `v-${Date.now()}-1`,
                                    label: "",
                                    price: Number(prev.price) || 0,
                                  },
                                ]
                              : prev.variants,
                        }))
                      }
                      className={`h-8 rounded-md text-xs font-poppins-medium transition-colors ${
                        productForm.pricingMode === mode.id
                          ? "bg-zinc-100 text-zinc-950 font-poppins-semi"
                          : "text-zinc-400 hover:text-zinc-100"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {productForm.pricingMode === "fixed" ? (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="150000"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3">
                  {/* Opsi spesifik mode Varian vs Per-Satuan */}
                  {productForm.pricingMode === "variants" ? (
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/80">
                      <div>
                        <p className="text-xs font-poppins-medium text-zinc-100">
                          Izinkan Multi-Pilih Varian
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          Cocok untuk Quest Act / Mancing agar pembeli bisa centang banyak paket sekaligus.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={productForm.allowMultiSelect}
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            allowMultiSelect: !prev.allowMultiSelect,
                          }))
                        }
                        className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                          productForm.allowMultiSelect
                            ? "bg-emerald-500"
                            : "bg-zinc-700"
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                            productForm.allowMultiSelect
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 pb-2.5 border-b border-zinc-800/80">
                      <div>
                        <label className="block text-[11px] text-zinc-400 mb-1">
                          Nama Satuan (mis. Item / Level)
                        </label>
                        <input
                          type="text"
                          value={productForm.unitLabel}
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              unitLabel: e.target.value,
                            })
                          }
                          placeholder="Item"
                          className="w-full h-9 px-2.5 rounded-md bg-[#10151a] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-400 mb-1">
                          Minimal Order
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={productForm.minQty}
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              minQty: e.target.value,
                            })
                          }
                          placeholder="10"
                          className="w-full h-9 px-2.5 rounded-md bg-[#10151a] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Toolbar Daftar Varian + Import Cepat Teks Pricelist */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-poppins-medium text-zinc-200">
                      Daftar Varian ({productForm.variants.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowBulkImporter((v) => !v)}
                        className="inline-flex items-center gap-1 px-2.5 h-7 rounded bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-[11px] text-zinc-200 font-poppins-medium transition-colors"
                      >
                        <ClipboardText className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Import Teks Pricelist</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleAddEmptyVariant}
                        className="inline-flex items-center gap-1 px-2.5 h-7 rounded bg-zinc-100 hover:bg-white text-[11px] text-zinc-950 font-poppins-semi transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Tambah Baris</span>
                      </button>
                    </div>
                  </div>

                  {/* Box Import Cepat dari Teks Pricelist */}
                  {showBulkImporter && (
                    <div className="p-3 rounded-md bg-[#10151a] border border-zinc-700/80 space-y-2">
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Tempel langsung daftar harga (mendukung format{" "}
                        <code className="text-zinc-200">Act 1: Rp 15.000</code>,{" "}
                        <code className="text-zinc-200">Daily = 7k</code>,{" "}
                        <code className="text-zinc-200">Main Quest = 20k - 30k</code>,{" "}
                        <code className="text-zinc-200">Liyue: Rp 80 / Item</code>, atau format 2 baris{" "}
                        <code className="text-zinc-200">Harga: Rp 7.000</code>):
                      </p>
                      <textarea
                        rows={4}
                        value={bulkPricelistText}
                        onChange={(e) => setBulkPricelistText(e.target.value)}
                        placeholder={
                          "Act 1: Rp. 15.000\nAct 2: Rp. 20.000\nAct 3: Rp. 25.000"
                        }
                        className="w-full p-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono focus:outline-none focus:border-zinc-500"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleImportBulkPricelist(false)}
                          className="h-7 px-3 rounded bg-zinc-100 hover:bg-white text-zinc-950 text-[11px] font-poppins-semi"
                        >
                          Tambahkan ke Daftar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleImportBulkPricelist(true)}
                          className="h-7 px-3 rounded bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-[11px] font-poppins-medium"
                        >
                          Ganti Semua Varian
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Baris-baris Varian */}
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {productForm.variants.map((v, idx) => (
                      <div
                        key={v.id || idx}
                        className="p-2.5 rounded-md bg-[#10151a] border border-zinc-800 space-y-2"
                      >
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Nama varian / Act / Region"
                            value={v.label}
                            onChange={(e) =>
                              handleUpdateVariantField(idx, {
                                label: e.target.value,
                              })
                            }
                            className="col-span-6 h-8 px-2.5 rounded bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                          />
                          <input
                            type="number"
                            placeholder="Harga"
                            value={v.price || ""}
                            onChange={(e) =>
                              handleUpdateVariantField(idx, {
                                price: Number(e.target.value) || 0,
                              })
                            }
                            className="col-span-3 h-8 px-2 rounded bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 tabular-nums focus:outline-none focus:border-zinc-500"
                          />
                          <input
                            type="number"
                            placeholder="Maks (ops.)"
                            value={v.maxPrice || ""}
                            onChange={(e) =>
                              handleUpdateVariantField(idx, {
                                maxPrice: Number(e.target.value) || undefined,
                              })
                            }
                            className="col-span-2 h-8 px-2 rounded bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 tabular-nums focus:outline-none focus:border-zinc-500"
                            title="Opsional: harga maksimal untuk rentang harga"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="col-span-1 h-8 rounded bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:text-white text-zinc-400 flex items-center justify-center"
                            title="Hapus varian"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-5 flex items-center gap-1.5 min-w-0">
                            {v.image && (
                              <div className="relative flex-shrink-0 group">
                                <AppImage
                                  src={v.image}
                                  alt={v.label || "Varian"}
                                  width={32}
                                  height={32}
                                  sizes="32px"
                                  className="w-8 h-8 rounded bg-zinc-950 border border-zinc-800 object-contain p-0.5"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateVariantField(idx, { image: "" })
                                  }
                                  className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-rose-400 hidden group-hover:flex items-center justify-center"
                                  title="Hapus gambar varian"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            )}
                            <label
                              className="h-8 px-2 rounded bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-[11px] text-zinc-200 font-poppins-medium inline-flex items-center gap-1 cursor-pointer flex-shrink-0 transition-colors"
                              title="Upload gambar / ikon material (auto-kompres WebP)"
                            >
                              <Upload className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleVariantImageUpload(idx, e)}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder={
                                v.image?.startsWith("data:")
                                  ? "Gambar terupload ✓"
                                  : "Atau URL gambar..."
                              }
                              value={v.image?.startsWith("data:") ? "" : v.image || ""}
                              onChange={(e) =>
                                handleUpdateVariantField(idx, {
                                  image: e.target.value,
                                })
                              }
                              className="w-full min-w-0 h-8 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Badge (ops.)"
                            value={v.badge || ""}
                            onChange={(e) =>
                              handleUpdateVariantField(idx, {
                                badge: e.target.value,
                              })
                            }
                            className="col-span-2 h-8 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-200 focus:outline-none focus:border-zinc-500"
                          />
                          {(() => {
                            const lineCount = (v.description || "")
                              .split(/\r?\n/)
                              .map((l) => l.trim())
                              .filter(Boolean).length;
                            const isEditingThis =
                              productSideEditor?.mode === "variant" &&
                              productSideEditor.index === idx;
                            return (
                              <button
                                type="button"
                                onClick={() =>
                                  setProductSideEditor(
                                    isEditingThis
                                      ? null
                                      : { mode: "variant", index: idx }
                                  )
                                }
                                className={`col-span-5 h-8 px-2.5 rounded border text-[11px] font-poppins-medium inline-flex items-center justify-between gap-1.5 transition-colors ${
                                  isEditingThis
                                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                                    : lineCount > 0
                                    ? "bg-zinc-900 border-zinc-700 text-zinc-100 hover:border-zinc-500"
                                    : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600"
                                }`}
                              >
                                <span className="inline-flex items-center gap-1.5 truncate">
                                  <NotePencil className="w-3.5 h-3.5 flex-shrink-0" />
                                  <span className="truncate">
                                    {lineCount > 0
                                      ? `Checklist / Catatan (${lineCount})`
                                      : "Tulis Catatan / Checklist"}
                                  </span>
                                </span>
                                <span className="text-[10px] opacity-75 flex-shrink-0">
                                  {isEditingThis ? "Aktif" : "Edit →"}
                                </span>
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Opsi Aktif / Nonaktif Estimasi Pengerjaan */}
              <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-poppins-medium text-zinc-100">
                      Tampilkan Estimasi Pengerjaan
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Matikan jika layanan ini tidak menampilkan badge estimasi durasi.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={productForm.hasEstimatedTime}
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        hasEstimatedTime: !prev.hasEstimatedTime,
                      }))
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                      productForm.hasEstimatedTime ? "bg-emerald-500" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                        productForm.hasEstimatedTime
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {productForm.hasEstimatedTime && (
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Estimasi Durasi
                    </label>
                    <input
                      type="text"
                      placeholder="30 Hari / 2–6 Jam"
                      value={productForm.estimatedTime}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          estimatedTime: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-[#10151a] border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                )}
              </div>

              {/* Opsi Aktif / Nonaktif Batas Slot (Khusus Paket Bulanan) */}
              <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-poppins-medium text-zinc-100">
                      Gunakan Batas Slot (Khusus Bulanan)
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Aktifkan jika layanan ini memiliki kuota slot terbatas.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={productForm.hasSlot}
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        hasSlot: !prev.hasSlot,
                        stock: !prev.hasSlot && prev.stock <= 0 ? 5 : prev.stock,
                      }))
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                      productForm.hasSlot ? "bg-emerald-500" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                        productForm.hasSlot
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {productForm.hasSlot && (
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Jumlah Slot Tersedia (0 = Slot Penuh)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={productForm.stock}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stock: Number(e.target.value),
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-[#10151a] border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Gambar Layanan (Upload / URL / Preset)
                </label>
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 relative">
                    <AppImage
                      src={productForm.image || "/images/image.png"}
                      alt="Preview"
                      fill
                      sizes="64px"
                      className={
                        (productForm.image || "").includes("/images/materials/") ||
                          (productForm.image || "").includes("/images/emblems") ||
                          (productForm.image || "").includes("/images/items") ||
                          (productForm.image || "").includes("/images/sn-mark.png")
                          ? "object-contain p-1.5"
                          : "object-cover"
                      }
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex gap-2">
                      <label className="ui-btn-secondary h-8 px-3 text-xs gap-1.5 cursor-pointer flex-none">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="hidden"
                        />
                      </label>
                      <select
                        value={
                          imagePresets.some((p) => p.url === productForm.image)
                            ? productForm.image
                            : ""
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setProductForm({
                              ...productForm,
                              image: e.target.value,
                            });
                          }
                        }}
                        className="flex-1 min-w-0 px-2.5 h-8 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                      >
                        <option value="">Preset...</option>
                        {imagePresets.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Atau tempel URL gambar..."
                      value={
                        productForm.image.startsWith("data:")
                          ? ""
                          : productForm.image
                      }
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          image: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-poppins-medium text-zinc-100 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-zinc-300" />
                      <span>Detail Rincian Joki (Opsional)</span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Menampilkan popup rincian pengerjaan & syarat joki saat diklik.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={productForm.hasDetail}
                    onClick={() =>
                      setProductForm({
                        ...productForm,
                        hasDetail: !productForm.hasDetail,
                      })
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                      productForm.hasDetail ? "bg-emerald-500" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                        productForm.hasDetail
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {productForm.hasDetail && (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      onFocus={() => setProductSideEditor({ mode: "detail" })}
                      placeholder="Tulis rincian layanan (daily, resin, syarat akun, jaminan manual)..."
                      value={productForm.detailInfo}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          detailInfo: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-md bg-[#10151a] border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProductSideEditor((prev) =>
                          prev?.mode === "detail" ? null : { mode: "detail" }
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded border text-[11px] font-poppins-medium transition-colors ${
                        productSideEditor?.mode === "detail"
                          ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                          : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600"
                      }`}
                    >
                      <NotePencil className="w-3.5 h-3.5" />
                      <span>
                        {productSideEditor?.mode === "detail"
                          ? "Editor & Preview Aktif di Samping"
                          : "Buka Editor Lega & Preview di Samping →"}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={productForm.popular}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      popular: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#38bfe0]"
                />
                <span>Tandai sebagai Layanan Populer</span>
              </label>
              </form>

              <div className="px-6 py-3.5 border-t border-zinc-800 bg-zinc-950/70 flex justify-end gap-2.5 flex-none">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="ui-btn-secondary px-4"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  form="product-editor-form"
                  className="ui-btn-primary px-5"
                >
                  {editingProductId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Layanan"}
                </button>
              </div>
            </div>

            {productSideEditor && (
              <ProductNotesSidePanel
                mode={productSideEditor.mode}
                game={productForm.game}
                productName={productForm.name}
                variant={
                  productSideEditor.mode === "variant"
                    ? productForm.variants[productSideEditor.index]
                    : undefined
                }
                variantIndex={
                  productSideEditor.mode === "variant"
                    ? productSideEditor.index
                    : undefined
                }
                value={
                  productSideEditor.mode === "variant"
                    ? productForm.variants[productSideEditor.index]?.description || ""
                    : productForm.detailInfo
                }
                onChange={(nextVal) => {
                  if (productSideEditor.mode === "variant") {
                    handleUpdateVariantField(productSideEditor.index, {
                      description: nextVal,
                    });
                  } else {
                    setProductForm((prev) => ({
                      ...prev,
                      detailInfo: nextVal,
                    }));
                  }
                }}
                onClose={() => setProductSideEditor(null)}
              />
            )}
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT KUPON */}
      {showCouponModal && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowCouponModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10151a] border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl"
          >
            <h3 className="text-lg font-poppins-semi text-zinc-100 mb-4">
              {editingCouponCode ? "Edit Kode Kupon" : "Tambah Kupon Baru"}
            </h3>
            <form onSubmit={handleSaveCoupon} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Kode Kupon
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="JOKIHEMAT15"
                    value={couponForm.code}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 uppercase focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Tipe Diskon
                  </label>
                  <select
                    value={couponForm.type}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        type: e.target.value as "fixed" | "percent",
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="fixed">Nominal (Rp)</option>
                    <option value="percent">Persentase (%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Judul Promo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Promo Rawat Akun Bulanan"
                  value={couponForm.title}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, title: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {couponForm.type === "percent"
                      ? "Persen Diskon (%)"
                      : "Nominal Diskon (Rp)"}
                  </label>
                  <input
                    type="number"
                    required
                    value={couponForm.value}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, value: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Min. Order (Rp)
                  </label>
                  <input
                    type="number"
                    value={couponForm.minSubtotal}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        minSubtotal: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              {couponForm.type === "percent" && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Maks. Potongan (Rp, opsional)
                  </label>
                  <input
                    type="number"
                    placeholder="35000"
                    value={couponForm.maxDiscount}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        maxDiscount: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Label Tiket
                  </label>
                  <input
                    type="text"
                    placeholder="Rp 15Rb"
                    value={couponForm.badge}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, badge: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Kuota
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={couponForm.quota}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, quota: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Expired
                  </label>
                  <input
                    type="date"
                    required
                    value={couponForm.expiresAt}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        expiresAt: e.target.value,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={couponForm.active}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, active: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#38bfe0]"
                />
                <span>Kupon aktif dan bisa langsung diklaim</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="ui-btn-secondary px-4"
                >
                  Batal
                </button>
                <button type="submit" className="ui-btn-primary px-5">
                  {editingCouponCode ? "Simpan Perubahan" : "Simpan Kupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT BANNER CAROUSEL + LIVE PREVIEW 16:9 DI SAMPING */}
      {showBannerModal && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowBannerModal(false)}
        >
          <div
            className="flex flex-col lg:flex-row items-stretch justify-center gap-4 w-full max-w-5xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#10151a] border border-zinc-800 rounded-xl p-6 flex-1 min-w-0 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-zinc-800">
                <h3 className="text-lg font-poppins-semi text-zinc-100">
                  {editingBannerId !== null
                    ? "Edit Slide Banner"
                    : "Tambah Slide Banner Baru"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBannerModal(false)}
                  className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                  aria-label="Tutup modal banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            <form onSubmit={handleSaveBanner} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Game
                  </label>
                  <select
                    value={bannerForm.game}
                    onChange={(e) => {
                      const game = e.target.value as BannerSlide["game"];
                      const stillMatches = products.some(
                        (p) => String(p.id) === bannerForm.productId && p.game === game
                      );
                      setBannerForm({
                        ...bannerForm,
                        game,
                        productId: stillMatches ? bannerForm.productId : "",
                      });
                    }}
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {ALL_GAMES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Tag Label
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Misal: Promo Joki"
                    value={bannerForm.tag}
                    onChange={(e) =>
                      setBannerForm({ ...bannerForm, tag: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="banner-product" className="block text-xs text-zinc-400 mb-1">
                  Produk yang dipromosikan
                </label>
                <select
                  id="banner-product"
                  value={bannerForm.productId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const prod = products.find((p) => String(p.id) === id);
                    const variantPrices = (prod?.variants || [])
                      .map((v) => v.price)
                      .filter((pr) => pr > 0);
                    const livePrice = prod
                      ? variantPrices.length > 0
                        ? Math.min(...variantPrices)
                        : prod.price
                      : 0;
                    setBannerForm({
                      ...bannerForm,
                      productId: id,
                      price: prod ? String(livePrice) : bannerForm.price,
                      name: bannerForm.name || prod?.name || "",
                    });
                  }}
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                >
                  <option value="">Tanpa produk (slide event / info)</option>
                  {products
                    .filter((p) => p.game === bannerForm.game && p.active !== false)
                    .map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name} · {p.category}
                      </option>
                    ))}
                </select>
                <p className="mt-1 text-[11px] text-zinc-500 leading-relaxed">
                  {bannerForm.productId
                    ? "Tombol banner otomatis jadi “Pilih Paket” / “Tambah ke Keranjang” untuk produk ini, dengan harga terkini. Ganti produknya kapan saja saat event berganti."
                    : "Slide tanpa produk menampilkan tombol “Lihat Katalog”. Cocok untuk pengumuman event."}
                </p>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Judul Banner
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Joki Eksplorasi 100%"
                  value={bannerForm.name}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, name: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  placeholder="Rincian singkat layanan joki..."
                  value={bannerForm.subtitle}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, subtitle: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Harga (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder={bannerForm.productId ? "Otomatis dari produk" : "Kosongkan untuk sembunyikan harga"}
                  value={bannerForm.price}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, price: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Gambar Banner 16:9 (Upload / Preset / URL)
                </label>
                <div className="flex items-start gap-3">
                  <div className="w-20 h-14 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 relative">
                    <AppImage
                      src={bannerForm.productImage || "/images/banner-genshin.jpg"}
                      alt="Preview banner"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex gap-2">
                      <label className="ui-btn-secondary h-8 px-3 text-xs gap-1.5 cursor-pointer flex-none">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBannerImageUpload}
                          className="hidden"
                        />
                      </label>
                      <select
                        value={
                          imagePresets.some(
                            (p) => p.url === bannerForm.productImage
                          )
                            ? bannerForm.productImage
                            : ""
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setBannerForm({
                              ...bannerForm,
                              productImage: e.target.value,
                            });
                          }
                        }}
                        className="flex-1 min-w-0 px-2.5 h-8 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                      >
                        <option value="">Preset...</option>
                        {imagePresets.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Atau tempel URL gambar..."
                      value={
                        bannerForm.productImage.startsWith("data:")
                          ? ""
                          : bannerForm.productImage
                      }
                      onChange={(e) =>
                        setBannerForm({
                          ...bannerForm,
                          productImage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBannerModal(false)}
                  className="ui-btn-secondary px-4"
                >
                  Batal
                </button>
                <button type="submit" className="ui-btn-primary px-5">
                  {editingBannerId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Banner"}
                </button>
              </div>
            </form>
          </div>

          <BannerPreviewSidePanel
            name={bannerForm.name}
            subtitle={bannerForm.subtitle}
            tag={bannerForm.tag}
            price={bannerForm.price}
            image={bannerForm.productImage}
            onChangeSubtitle={(val) =>
              setBannerForm((prev) => ({ ...prev, subtitle: val }))
            }
          />
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ""}
        description={confirmAction?.description || ""}
        confirmLabel={confirmAction?.confirmLabel}
        loading={confirmLoading}
        onConfirm={executeConfirmedAction}
        onCancel={() => {
          if (!confirmLoading) setConfirmAction(null);
        }}
      />
    </div>
  );
};

export default DashboardLayout;
