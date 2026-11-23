"use client";

import React, { useState, useEffect } from "react";
import DashboardSidebar from "@/components/Blocks/DashboardSidebar";
import DashboardNavbar from "@/components/Blocks/DashboardNavbar";
import DashboardStats from "@/components/Blocks/DashboardStats";
import DashboardTable, { DashboardUser } from "@/components/Blocks/DashboardTable";
import DashboardChart from "@/components/Blocks/DashboardChart";
import {
  Plus,
  Trash as Trash2,
  CheckCircle as CheckCircle2,
  Clock,
  XCircle,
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
} from "@phosphor-icons/react/dist/ssr";
import {
  useAppDispatch,
  useAppSelector,
  addProduct,
  updateProduct,
  deleteProduct,
  updateStoreConfig,
  addBanner,
  updateBanner,
  deleteBanner,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  updateOrderStatus,
  updateTestimonialStatus,
  deleteTestimonial,
  pushToast,
  ManagedProduct,
  StoreConfigState,
  BannerSlide,
  CouponData,
} from "@/store/ReduxProvider";
import { gameCategoriesMap } from "@/data/products";
import { InstantLink as Link } from "@/context/InstantNav";

const initialUsers: DashboardUser[] = [
  {
    id: 1,
    name: "Sultan Andara",
    email: "sultan@gmail.com",
    game: "Honkai Star Rail",
    role: "VIP",
    status: "Active",
  },
  {
    id: 2,
    name: "Endministrator",
    email: "endmin@talos.io",
    game: "Arknights: Endfield",
    role: "User",
    status: "Active",
  },
  {
    id: 3,
    name: "Traveler Lumine",
    email: "lumine@teyvat.gg",
    game: "Genshin Impact",
    role: "User",
    status: "Active",
  },
  {
    id: 4,
    name: "Kafka Hunter",
    email: "kafka@stellaron.org",
    game: "Honkai Star Rail",
    role: "Admin",
    status: "Inactive",
  },
];

const imagePresets = [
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
  { label: "Default Item", url: "/images/image.png" },
];

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const DashboardLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const registeredUsers = useAppSelector((s) => s.auth.registeredUsers);
  const products = useAppSelector((s) => s.catalog.products);
  const globalConfig = useAppSelector((s) => s.catalog.config);
  const banners = useAppSelector((s) => s.catalog.banners);
  const orders = useAppSelector((s) => s.catalog.orders);
  const coupons = useAppSelector((s) => s.catalog.coupons);
  const testimonials = useAppSelector((s) => s.catalog.testimonials);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const [users, setUsers] = useState<DashboardUser[]>(initialUsers);

  // Sinkronisasi otomatis user yang baru mendaftar lewat /register ke tabel Manajemen User
  useEffect(() => {
    if (!registeredUsers || registeredUsers.length === 0) return;
    setUsers((prev) => {
      const existingEmails = new Set(prev.map((u) => u.email.toLowerCase()));
      const newlyRegistered = registeredUsers
        .filter((ru) => !existingEmails.has(ru.email.toLowerCase()))
        .map((ru, idx) => ({
          id: 1000 + idx + prev.length,
          name: ru.username,
          email: ru.email,
          game: ru.favoriteGame || "Genshin Impact",
          role: "User",
          status: "Active" as const,
        }));
      return newlyRegistered.length > 0 ? [...newlyRegistered, ...prev] : prev;
    });
  }, [registeredUsers]);

  // Modal Tambah / Edit Banner Carousel
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<number | null>(null);
  const [bannerForm, setBannerForm] = useState<{
    name: string;
    subtitle: string;
    game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
    tag: string;
    price: string;
    productImage: string;
  }>({
    name: "",
    subtitle: "",
    game: "Genshin Impact",
    tag: "Bundle Promo",
    price: "",
    productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
  });

  const [orderGameFilter, setOrderGameFilter] = useState("Semua");
  const [orderStatusFilter, setOrderStatusFilter] = useState("Semua");
  const [productGameFilter, setProductGameFilter] = useState("Semua");
  const [testimonialStatusFilter, setTestimonialStatusFilter] = useState<
    "Semua" | "Pending" | "Approved"
  >("Semua");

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

  // Modal Tambah / Edit Produk
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState<{
    name: string;
    game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
    category: string;
    price: string;
    stock: number;
    image: string;
    popular: boolean;
    hasDetail: boolean;
    detailInfo: string;
  }>({
    name: "",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: "",
    stock: 100,
    image: "/images/endfield-icon.jpg",
    popular: false,
    hasDetail: false,
    detailInfo: "",
  });

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    game: "Arknights: Endfield",
    role: "User",
  });

  const [storeConfig, setStoreConfig] =
    useState<StoreConfigState>(globalConfig);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setStoreConfig(globalConfig);
  }, [globalConfig]);

  const availableCategoriesForGame = (
    gameCategoriesMap[productForm.game] || []
  ).filter((c) => c !== "Semua Item");

  const openAddModal = () => {
    setEditingProductId(null);
    setProductForm({
      name: "",
      game: "Arknights: Endfield",
      category: "Originium Prime",
      price: "",
      stock: 100,
      image: "/images/endfield-icon.jpg",
      popular: false,
      hasDetail: false,
      detailInfo: "",
    });
    setShowProductModal(true);
  };

  const openEditModal = (prod: ManagedProduct) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name,
      game: prod.game,
      category: prod.category,
      price: String(prod.price),
      stock: prod.stock,
      image: prod.image,
      popular: Boolean(prod.popular),
      hasDetail: Boolean(prod.hasDetail),
      detailInfo: prod.detailInfo || "",
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) return;

    const payload: ManagedProduct = {
      id: editingProductId ?? Date.now(),
      name: productForm.name.trim(),
      game: productForm.game,
      category: productForm.category,
      price: Number(productForm.price),
      stock: Number(productForm.stock) || 0,
      image: productForm.image,
      popular: productForm.popular,
      hasDetail: productForm.hasDetail,
      detailInfo: productForm.detailInfo.trim() || undefined,
    };

    if (editingProductId !== null) {
      dispatch(updateProduct(payload));
    } else {
      dispatch(addProduct(payload));
    }

    setShowProductModal(false);
    setActiveTab("products");
  };

  const handleToggleProductDetail = (prod: ManagedProduct) => {
    if (!prod.hasDetail && !prod.detailInfo?.trim()) {
      setEditingProductId(prod.id);
      setProductForm({
        name: prod.name,
        game: prod.game,
        category: prod.category,
        price: String(prod.price),
        stock: prod.stock,
        image: prod.image,
        popular: Boolean(prod.popular),
        hasDetail: true,
        detailInfo: "",
      });
      setShowProductModal(true);
      return;
    }
    dispatch(updateProduct({ ...prod, hasDetail: !prod.hasDetail }));
  };

  const handleAdjustStock = (prod: ManagedProduct, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    dispatch(updateProduct({ ...prod, stock: nextStock }));
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProductForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTogglePopular = (prod: ManagedProduct) => {
    dispatch(updateProduct({ ...prod, popular: !prod.popular }));
  };

  const handleToggleUserStatus = (id: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u
      )
    );
  };

  const handleOrderStatusChange = (
    id: string,
    newStatus: "Completed" | "Pending" | "Cancelled"
  ) => {
    dispatch(updateOrderStatus({ id, status: newStatus }));
  };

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

  const handleSaveCoupon = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanCode = couponForm.code.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleanCode || !couponForm.title.trim() || !couponForm.value) return;

    const existing = coupons.find((c) => c.code === editingCouponCode);
    const valNum = Number(couponForm.value) || 0;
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
        `Diskon ${autoBadge} untuk top-up pilihan`,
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

    if (editingCouponCode) {
      dispatch(updateCoupon({ originalCode: editingCouponCode, data: payload }));
    } else {
      dispatch(addCoupon(payload));
    }
    setShowCouponModal(false);
  };

  const handleToggleCouponActive = (coupon: CouponData) => {
    dispatch(
      updateCoupon({
        originalCode: coupon.code,
        data: { ...coupon, active: !coupon.active },
      })
    );
  };

  const openAddBannerModal = () => {
    setEditingBannerId(null);
    setBannerForm({
      name: "",
      subtitle: "",
      game: "Genshin Impact",
      tag: "Bundle Promo",
      price: "",
      productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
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
      price: String(banner.price),
      productImage: banner.productImage,
    });
    setShowBannerModal(true);
  };

  const handleBannerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBannerForm((prev) => ({
          ...prev,
          productImage: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBanner = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bannerForm.name.trim() || !bannerForm.price) return;

    const glowMap: Record<BannerSlide["game"], string> = {
      "Genshin Impact":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(129, 140, 248, 0.32) 0%, rgba(59, 130, 246, 0.12) 45%, transparent 78%)",
      "Honkai Star Rail":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(192, 132, 252, 0.32) 0%, rgba(244, 114, 182, 0.12) 45%, transparent 78%)",
      "Arknights: Endfield":
        "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(250, 204, 21, 0.24) 0%, rgba(161, 161, 170, 0.1) 45%, transparent 78%)",
    };

    const existing = banners.find((b) => b.id === editingBannerId);
    const id = editingBannerId ?? Date.now();
    const imgSrc = bannerForm.productImage || "/images/image.png";
    const payload: BannerSlide = {
      id,
      productId: existing?.productId ?? 200 + banners.length + 1,
      name: bannerForm.name.trim(),
      subtitle: bannerForm.subtitle.trim() || `Paket promo spesial ${bannerForm.game}`,
      game: bannerForm.game,
      tag: bannerForm.tag.trim() || bannerForm.game,
      price: Number(bannerForm.price) || 0,
      productImage: imgSrc,
      bannerImage: imgSrc,
      accentGlow: glowMap[bannerForm.game],
    };

    if (editingBannerId !== null) {
      dispatch(updateBanner(payload));
      dispatch(pushToast({ message: "Banner carousel diperbarui", type: "success" }));
    } else {
      dispatch(addBanner(payload));
      dispatch(pushToast({ message: "Banner carousel baru ditambahkan", type: "success" }));
    }
    setShowBannerModal(false);
  };

  const handleExportCSV = () => {
    const headers = ["ID,Customer,UID,Game,Item,Amount,Status,Date"];
    const rows = filteredOrders.map(
      (o) =>
        `"${o.id}","${o.customer}","${o.uid}","${o.game}","${o.item}",${o.amount},"${o.status}","${o.date}"`
    );
    const blob = new Blob([headers.concat(rows).join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transaksi-saynote.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;
    setUsers((prev) => [
      {
        id: Date.now(),
        ...newUser,
        status: "Active",
      },
      ...prev,
    ]);
    setNewUser({
      name: "",
      email: "",
      game: "Arknights: Endfield",
      role: "User",
    });
  };

  const handleDeleteUser = (id: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const handleSaveSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    dispatch(updateStoreConfig(storeConfig));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const totalRevenueNum = orders
    .filter((o) => o.status === "Completed")
    .reduce((acc, o) => acc + o.amount, 0);

  const filteredOrders = orders.filter((o) => {
    const matchGame =
      orderGameFilter === "Semua" || o.game === orderGameFilter;
    const matchStatus =
      orderStatusFilter === "Semua" || o.status === orderStatusFilter;
    const matchSearch =
      o.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchGame && matchStatus && matchSearch;
  });

  const filteredProducts = products.filter((p) => {
    const matchGame =
      productGameFilter === "Semua" || p.game === productGameFilter;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchGame && matchSearch;
  });

  const gameList = [
    "Semua",
    "Honkai Star Rail",
    "Genshin Impact",
    "Arknights: Endfield",
  ];

  if (!authUser || authUser.role !== "Admin") {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center px-4">
        <div className="bg-[#121215] border border-zinc-800 rounded-md p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-poppins-semi text-white">
            Akses Dashboard Terbatas
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Silakan login sebagai Admin terlebih dahulu untuk mengelola transaksi, produk, dan pengguna.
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

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100 relative">
      <DashboardSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardNavbar
          onMenuClick={() => setSidebarOpen(true)}
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickAdd={openAddModal}
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <DashboardStats
                totalUsers={users.length + 1236}
                totalOrders={orders.length + 313}
                totalRevenue={formatIDR(totalRevenueNum + 16061000)}
                growth="+24.5%"
              />

              {/* Ringkasan per Game */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  "Honkai Star Rail",
                  "Genshin Impact",
                  "Arknights: Endfield",
                ].map((gameName) => {
                  const count = products.filter(
                    (p) => p.game === gameName
                  ).length;
                  const totalStock = products
                    .filter((p) => p.game === gameName)
                    .reduce((s, p) => s + p.stock, 0);
                  return (
                    <div
                      key={gameName}
                      className="bg-[#121215] border border-zinc-800 rounded-md p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs text-zinc-400">{gameName}</p>
                        <p className="text-base font-poppins-semi text-zinc-100 mt-0.5">
                          {count} Paket Aktif
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          Total Stok: {totalStock}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProductGameFilter(gameName);
                          setActiveTab("products");
                        }}
                        className="ui-btn-secondary h-8 px-3 text-xs"
                      >
                        Atur
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <DashboardChart className="lg:col-span-2" />
                <DashboardTable
                  users={users}
                  onToggleStatus={handleToggleUserStatus}
                />
              </div>

              <section className="bg-[#121215] border border-zinc-800 rounded-md p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
                      Transaksi Real-Time Terbaru
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Pantau pesanan top-up masuk dari semua game
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="ui-btn-secondary h-8 px-3 text-xs"
                  >
                    Kelola Semua Order →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-poppins-medium">
                        <th className="py-2.5 px-2">ID Order</th>
                        <th className="py-2.5 px-2">Pembeli & UID</th>
                        <th className="py-2.5 px-2">Game</th>
                        <th className="py-2.5 px-2">Item</th>
                        <th className="py-2.5 px-2">Nominal</th>
                        <th className="py-2.5 px-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 4).map((ord) => (
                        <tr
                          key={ord.id}
                          className="border-b border-zinc-800/60 hover:bg-zinc-900/50 transition-colors"
                        >
                          <td className="py-3 px-2 font-poppins-semi text-blue-400">
                            {ord.id}
                          </td>
                          <td className="py-3 px-2">
                            <p className="font-poppins-medium text-zinc-100">
                              {ord.customer}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              UID: {ord.uid}
                            </p>
                          </td>
                          <td className="py-3 px-2 text-zinc-300">{ord.game}</td>
                          <td className="py-3 px-2 text-zinc-300">{ord.item}</td>
                          <td className="py-3 px-2 font-poppins-semi text-zinc-100">
                            {formatIDR(ord.amount)}
                          </td>
                          <td className="py-3 px-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs border font-poppins-medium ${
                                ord.status === "Completed"
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : ord.status === "Pending"
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                                  : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                              }`}
                            >
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* TAB 2: ORDERS */}
          {activeTab === "orders" && (
            <section className="bg-[#121215] border border-zinc-800 rounded-md p-5 sm:p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
                    Daftar Transaksi Top-Up ({filteredOrders.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Filter berdasarkan game atau status, ubah status, atau ekspor ke CSV
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {gameList.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setOrderGameFilter(g)}
                      className={`px-3 py-1.5 rounded-sm text-xs border font-poppins-medium transition-colors ${
                        orderGameFilter === g
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-sm text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="ui-btn-secondary h-8 px-3 text-xs gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 font-poppins-medium">
                      <th className="py-2.5 px-2">ID</th>
                      <th className="py-2.5 px-2">Pembeli & UID</th>
                      <th className="py-2.5 px-2">Game</th>
                      <th className="py-2.5 px-2">Paket Item</th>
                      <th className="py-2.5 px-2">Harga</th>
                      <th className="py-2.5 px-2">Waktu</th>
                      <th className="py-2.5 px-2">Aksi Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => (
                      <tr
                        key={ord.id}
                        className="border-b border-zinc-800/60 hover:bg-zinc-900/50 transition-colors"
                      >
                        <td className="py-3 px-2 font-poppins-semi text-blue-400">
                          {ord.id}
                        </td>
                        <td className="py-3 px-2">
                          <p className="font-poppins-medium text-zinc-100">
                            {ord.customer}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            UID: {ord.uid}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-zinc-300">{ord.game}</td>
                        <td className="py-3 px-2 text-zinc-300">{ord.item}</td>
                        <td className="py-3 px-2 font-poppins-semi text-zinc-100">
                          {formatIDR(ord.amount)}
                        </td>
                        <td className="py-3 px-2 text-zinc-500">{ord.date}</td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(ord.id, "Completed")
                              }
                              className={`p-1.5 rounded-sm border transition-colors ${
                                ord.status === "Completed"
                                  ? "bg-emerald-600 border-emerald-500 text-white"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-emerald-400"
                              }`}
                              title="Tandai Selesai"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(ord.id, "Pending")
                              }
                              className={`p-1.5 rounded-sm border transition-colors ${
                                ord.status === "Pending"
                                  ? "bg-amber-600 border-amber-500 text-white"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-amber-400"
                              }`}
                              title="Tandai Pending"
                            >
                              <Clock className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(ord.id, "Cancelled")
                              }
                              className={`p-1.5 rounded-sm border transition-colors ${
                                ord.status === "Cancelled"
                                  ? "bg-rose-600 border-rose-500 text-white"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-rose-400"
                              }`}
                              title="Batalkan"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TAB 3: PRODUCTS & GAMES */}
          {activeTab === "products" && (
            <section className="bg-[#121215] border border-zinc-800 rounded-md p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
                    Atur Katalog Produk & Game ({filteredProducts.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Tambah, edit harga/stok, tandai populer, atau hapus produk (langsung sinkron ke Toko)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {gameList.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setProductGameFilter(g)}
                      className={`px-3 py-1.5 rounded-sm text-xs border font-poppins-medium transition-colors ${
                        productGameFilter === g
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="ui-btn-primary h-8 px-3 text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Produk Baru</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-md p-4 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="flex gap-3 items-start">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-14 h-14 rounded-sm object-cover border border-zinc-800 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-sm bg-blue-500/10 border border-blue-500/30 text-blue-400 font-poppins-medium truncate">
                            <Gamepad2 className="w-3 h-3 flex-shrink-0" />
                            {prod.game}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleProductDetail(prod)}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm border text-[10px] font-poppins-medium transition-colors ${
                                prod.hasDetail
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-200"
                              }`}
                              title={
                                prod.hasDetail
                                  ? "Detail Produk Aktif (klik untuk nonaktifkan)"
                                  : "Aktifkan Detail Tambahan Produk"
                              }
                            >
                              <Info className="w-3 h-3" />
                              <span>{prod.hasDetail ? "Detail ON" : "Detail OFF"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePopular(prod)}
                              className={`p-1 rounded-sm border text-[10px] transition-colors ${
                                prod.popular
                                  ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-amber-400"
                              }`}
                              title={
                                prod.popular
                                  ? "Produk Populer (klik untuk lepas)"
                                  : "Tandai sebagai Populer"
                              }
                            >
                              <Star
                                className="w-3 h-3"
                                weight={prod.popular ? "fill" : "regular"}
                              />
                            </button>
                          </div>
                        </div>
                        <h3 className="text-sm font-poppins-semi text-zinc-100 truncate">
                          {prod.name}
                        </h3>
                        <p className="text-xs text-zinc-500">
                          Kategori: {prod.category}
                        </p>
                        <p className="text-sm font-poppins-semi text-blue-400 mt-1">
                          {formatIDR(prod.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-zinc-500">Stok:</span>
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(prod, -10)}
                          className="w-6 h-6 rounded-sm bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300"
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-poppins-semi text-zinc-200">
                          {prod.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(prod, 10)}
                          className="w-6 h-6 rounded-sm bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(prod)}
                          className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 hover:bg-blue-600 hover:border-blue-500 text-zinc-300 hover:text-white transition-colors"
                          title="Edit Produk"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => dispatch(deleteProduct(prod.id))}
                          className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-500 text-zinc-400 hover:text-white transition-colors"
                          title="Hapus Produk"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 4: USERS */}
          {activeTab === "users" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <section className="bg-[#121215] border border-zinc-800 rounded-md p-5 sm:p-6">
                  <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-4">
                    Daftar Akun Terdaftar ({users.length})
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500 font-poppins-medium">
                          <th className="py-2.5 px-2">Nama & Email</th>
                          <th className="py-2.5 px-2">Game Favorit</th>
                          <th className="py-2.5 px-2">Role</th>
                          <th className="py-2.5 px-2">Status</th>
                          <th className="py-2.5 px-2">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr
                            key={u.id}
                            className="border-b border-zinc-800/60 hover:bg-zinc-900/50"
                          >
                            <td className="py-3 px-2">
                              <p className="font-poppins-medium text-zinc-100">
                                {u.name}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {u.email}
                              </p>
                            </td>
                            <td className="py-3 px-2 text-zinc-300">{u.game}</td>
                            <td className="py-3 px-2 text-zinc-400">{u.role}</td>
                            <td className="py-3 px-2">
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(u.id)}
                                className={`px-2.5 py-0.5 rounded-sm text-xs border font-poppins-medium ${
                                  u.status === "Active"
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                    : "bg-zinc-900 border-zinc-800 text-zinc-500"
                                }`}
                              >
                                {u.status}
                              </button>
                            </td>
                            <td className="py-3 px-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-500 text-zinc-400 hover:text-white transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              <section className="bg-[#121215] border border-zinc-800 rounded-md p-5 sm:p-6 h-fit">
                <h3 className="text-base font-poppins-semi text-zinc-100 mb-4">
                  Tambah Pengguna Baru
                </h3>
                <form
                  onSubmit={handleAddUser}
                  className="space-y-3.5 text-xs sm:text-sm"
                >
                  <div>
                    <label className="block text-zinc-400 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={newUser.name}
                      onChange={(e) =>
                        setNewUser({ ...newUser, name: e.target.value })
                      }
                      placeholder="Contoh: Chen Qianyu"
                      className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={newUser.email}
                      onChange={(e) =>
                        setNewUser({ ...newUser, email: e.target.value })
                      }
                      placeholder="chen@endfield.gg"
                      className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">
                      Game Utama
                    </label>
                    <select
                      value={newUser.game}
                      onChange={(e) =>
                        setNewUser({ ...newUser, game: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    >
                      <option value="Arknights: Endfield">
                        Arknights: Endfield
                      </option>
                      <option value="Honkai Star Rail">Honkai Star Rail</option>
                      <option value="Genshin Impact">Genshin Impact</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Role</label>
                    <select
                      value={newUser.role}
                      onChange={(e) =>
                        setNewUser({ ...newUser, role: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    >
                      <option value="User">User</option>
                      <option value="VIP">VIP</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <button type="submit" className="ui-btn-primary w-full mt-2">
                    Simpan Pengguna
                  </button>
                </form>
              </section>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === "settings" && (
            <section className="bg-[#121215] border border-zinc-800 rounded-md p-5 sm:p-6 max-w-2xl">
              <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-1">
                Pengaturan Konfigurasi Toko
              </h2>
              <p className="text-xs text-zinc-500 mb-5">
                Perubahan langsung diterapkan ke halaman Keranjang & Checkout WhatsApp
              </p>

              <form
                onSubmit={handleSaveSettings}
                className="space-y-4 text-xs sm:text-sm"
              >
                <div>
                  <label className="block text-zinc-400 mb-1">Nama Toko</label>
                  <input
                    type="text"
                    value={storeConfig.storeName}
                    onChange={(e) =>
                      setStoreConfig({
                        ...storeConfig,
                        storeName: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 mb-1">
                      Nomor WhatsApp Admin
                    </label>
                    <input
                      type="text"
                      value={storeConfig.waNumber}
                      onChange={(e) =>
                        setStoreConfig({
                          ...storeConfig,
                          waNumber: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">
                      Diskon Promo Default (Rp)
                    </label>
                    <input
                      type="number"
                      value={storeConfig.promoDiscount}
                      onChange={(e) =>
                        setStoreConfig({
                          ...storeConfig,
                          promoDiscount: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">
                    Pengumuman Banner Toko
                  </label>
                  <input
                    type="text"
                    value={storeConfig.announcement}
                    onChange={(e) =>
                      setStoreConfig({
                        ...storeConfig,
                        announcement: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-md bg-zinc-950 border border-zinc-800">
                  <div>
                    <p className="font-poppins-medium text-zinc-100">
                      Mode Maintenance
                    </p>
                    <p className="text-xs text-zinc-500">
                      Tutup sementara transaksi saat update patch game
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={storeConfig.maintenanceMode}
                    onChange={(e) =>
                      setStoreConfig({
                        ...storeConfig,
                        maintenanceMode: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-blue-600"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" className="ui-btn-primary px-6 gap-2">
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan</span>
                  </button>
                  {savedNotice && (
                    <span className="text-xs text-emerald-400 font-poppins-medium">
                      ✓ Pengaturan tersimpan & aktif di Toko!
                    </span>
                  )}
                </div>
              </form>
            </section>
          )}

          {/* TAB: MANAJEMEN BANNER CAROUSEL */}
          {activeTab === "banners" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#121215] border border-zinc-800 rounded-md p-4">
                <div>
                  <h2 className="text-sm sm:text-base font-poppins-semi text-white flex items-center gap-2">
                    <Images className="w-4 h-4 text-zinc-300" />
                    <span>Manajemen Banner Carousel ({banners.length})</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Tambah, edit gambar/harga, atau hapus slide promo yang tampil di Hero Beranda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddBannerModal}
                  className="ui-btn-primary h-9 px-4 text-xs gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Banner</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#121215] border border-zinc-800 rounded-md p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-28 h-28 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                      <img
                        src={b.bannerImage || b.productImage}
                        alt={b.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div>
                        <span className="inline-block text-[10px] px-2 py-0.5 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-300 font-poppins-medium mb-1">
                          {b.tag}
                        </span>
                        <h3 className="text-sm font-poppins-semi text-white truncate">
                          {b.name}
                        </h3>
                        <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5">
                          {b.subtitle}
                        </p>
                        <p className="text-xs sm:text-sm font-poppins-semi text-zinc-100 mt-1.5 tabular-nums">
                          {formatIDR(b.price)}
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
                        <button
                          type="button"
                          onClick={() => openEditBannerModal(b)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 text-[11px] font-poppins-medium"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={banners.length <= 1}
                          onClick={() => dispatch(deleteBanner(b.id))}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-poppins-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 6: MANAJEMEN KUPON & VOUCHER */}
          {activeTab === "coupons" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#121215] border border-zinc-800 rounded-md p-4">
                <div>
                  <h2 className="text-sm sm:text-base font-poppins-semi text-white flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-blue-400" />
                    <span>Manajemen Kode Kupon ({coupons.length})</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Kupon yang aktif otomatis bisa diklaim di tiket holografik keranjang belanja.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddCouponModal}
                  className="ui-btn-primary h-9 px-4 text-xs gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Kupon</span>
                </button>
              </div>

              <div className="bg-[#121215] border border-zinc-800 rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
                    <thead className="bg-zinc-900/70 text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                      <tr>
                        <th className="py-3 px-4">Kode Kupon</th>
                        <th className="py-3 px-4">Potongan</th>
                        <th className="py-3 px-4">Min. Belanja</th>
                        <th className="py-3 px-4">Kuota</th>
                        <th className="py-3 px-4">Kedaluwarsa</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {coupons.map((c) => {
                        const isFull = c.usedCount >= c.quota;
                        return (
                          <tr key={c.code} className="hover:bg-zinc-900/40">
                            <td className="py-3 px-4">
                              <p className="font-poppins-semi text-blue-400 tracking-wider">
                                {c.code}
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {c.title}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded-sm bg-blue-600/15 border border-blue-500/30 text-blue-300 text-[11px] font-poppins-semi">
                                {c.type === "percent"
                                  ? `${c.value}%`
                                  : formatIDR(c.value)}
                              </span>
                              {c.type === "percent" && c.maxDiscount && (
                                <p className="text-[10px] text-zinc-500 mt-0.5">
                                  Maks. {formatIDR(c.maxDiscount)}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4 text-zinc-300">
                              {c.minSubtotal > 0
                                ? formatIDR(c.minSubtotal)
                                : "Tanpa min."}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-xs font-poppins-medium ${
                                  isFull ? "text-rose-400" : "text-zinc-200"
                                }`}
                              >
                                {c.usedCount} / {c.quota}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-zinc-400">
                              {c.expiresAt}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => handleToggleCouponActive(c)}
                                className={`px-2 py-0.5 rounded-sm border text-[11px] font-poppins-medium transition-colors ${
                                  c.active
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                                    : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                                }`}
                              >
                                {c.active ? "Aktif" : "Nonaktif"}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditCouponModal(c)}
                                  className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-blue-500"
                                  title="Edit kupon"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => dispatch(deleteCoupon(c.code))}
                                  className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-rose-400 hover:bg-rose-600 hover:text-white"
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
              </div>
            </section>
          )}

          {/* TAB 7: MODERASI TESTIMONI */}
          {activeTab === "testimonials" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#121215] border border-zinc-800 rounded-md p-4">
                <div>
                  <h2 className="text-sm sm:text-base font-poppins-semi text-white flex items-center gap-2">
                    <MessageSquareQuote className="w-4 h-4 text-blue-400" />
                    <span>Moderasi Testimoni Pembeli</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Setujui ulasan pembeli agar tampil di halaman /testimoni.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {(["Semua", "Pending", "Approved"] as const).map((st) => {
                    const count =
                      st === "Semua"
                        ? testimonials.length
                        : testimonials.filter((t) => t.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTestimonialStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-md text-xs border font-poppins-medium transition-colors ${
                          testimonialStatusFilter === st
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        {st} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {testimonials
                  .filter(
                    (t) =>
                      testimonialStatusFilter === "Semua" ||
                      t.status === testimonialStatusFilter
                  )
                  .map((t) => (
                    <div
                      key={t.id}
                      className="bg-[#121215] border border-zinc-800 rounded-md p-4 flex flex-col sm:flex-row gap-3.5"
                    >
                      <div className="w-full sm:w-24 h-24 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                        <img
                          src={t.picture || "/images/image.png"}
                          alt={t.item}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-poppins-semi text-white truncate">
                              {t.name}
                            </p>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-sm border font-poppins-medium flex-shrink-0 ${
                                t.status === "Approved"
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-blue-400">
                            {t.game} / {t.item}
                          </p>
                          <div className="flex items-center gap-0.5 my-1 text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                weight={i < t.rating ? "fill" : "regular"}
                                className={`w-3 h-3 ${
                                  i < t.rating
                                    ? "text-amber-400"
                                    : "text-zinc-700"
                                }`}
                              />
                            ))}
                            <span className="text-[10px] text-zinc-500 ml-1.5">
                              {t.time}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-300 leading-relaxed">
                            &ldquo;{t.comment}&rdquo;
                          </p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
                          {t.status === "Pending" ? (
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateTestimonialStatus({
                                    id: t.id,
                                    status: "Approved",
                                  })
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600 hover:text-white text-[11px] font-poppins-medium transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Setujui</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateTestimonialStatus({
                                    id: t.id,
                                    status: "Pending",
                                  })
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-[11px] font-poppins-medium transition-colors"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Sembunyikan</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => dispatch(deleteTestimonial(t.id))}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-[11px] font-poppins-medium transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#121215] border border-zinc-800 rounded-md p-6 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-4">
              {editingProductId !== null
                ? "Edit Paket Produk"
                : "Tambah Paket Produk Baru"}
            </h3>
            <form
              onSubmit={handleSaveProduct}
              className="space-y-3.5 text-xs sm:text-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Pilih Game</label>
                  <select
                    value={productForm.game}
                    onChange={(e) => {
                      const nextGame = e.target.value as
                        | "Honkai Star Rail"
                        | "Genshin Impact"
                        | "Arknights: Endfield";
                      const validCats = (
                        gameCategoriesMap[nextGame] || []
                      ).filter((c) => c !== "Semua Item");
                      setProductForm({
                        ...productForm,
                        game: nextGame,
                        category: validCats[0] || "Special Promo",
                      });
                    }}
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Arknights: Endfield">
                      Arknights: Endfield
                    </option>
                    <option value="Honkai Star Rail">Honkai Star Rail</option>
                    <option value="Genshin Impact">Genshin Impact</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Kategori</label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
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
                <label className="block text-zinc-400 mb-1">
                  Nama Paket Item
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 1980 Originium Prime"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="150000"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Stok</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        stock: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5">
                  Gambar Produk (Upload / URL / Preset)
                </label>
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                    <img
                      src={productForm.image || "/images/image.png"}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex gap-2">
                      <label className="ui-btn-secondary h-8 px-3 text-xs gap-1.5 cursor-pointer flex-none">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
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
                        className="flex-1 min-w-0 px-2.5 h-8 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                      >
                        <option value="">Pilih Preset...</option>
                        {imagePresets.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Atau tempel URL gambar (https://...)"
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
                      className="w-full px-3 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Opsi ON/OFF Detail Tambahan Produk */}
              <div className="p-3 rounded-md bg-zinc-950 border border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-poppins-medium text-zinc-100 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      <span>Tambahkan Detail Produk (Opsional)</span>
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Jika aktif, produk menampilkan popup informasi tambahan saat diklik.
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
                      productForm.hasDetail ? "bg-blue-600" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${
                        productForm.hasDetail ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {productForm.hasDetail && (
                  <textarea
                    rows={3}
                    placeholder="Tulis detail bonus, estimasi proses, atau syarat produk ini..."
                    value={productForm.detailInfo}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        detailInfo: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-[#121215] border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                  />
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
                  className="w-4 h-4 accent-blue-600"
                />
                <span>Tampilkan di seksi Produk Populer</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="ui-btn-secondary px-4"
                >
                  Batal
                </button>
                <button type="submit" className="ui-btn-primary px-5">
                  {editingProductId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Kupon */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#121215] border border-zinc-800 rounded-md p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-4">
              {editingCouponCode ? "Edit Kode Kupon" : "Tambah Kupon Baru"}
            </h3>
            <form
              onSubmit={handleSaveCoupon}
              className="space-y-3 text-xs sm:text-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Kode Kupon</label>
                  <input
                    type="text"
                    required
                    placeholder="CONTOH: PROMO20"
                    value={couponForm.code}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 uppercase focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Tipe Diskon</label>
                  <select
                    value={couponForm.type}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        type: e.target.value as "fixed" | "percent",
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="fixed">Nominal (Rp)</option>
                    <option value="percent">Persentase (%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Judul Promo</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Promo Weekend HSR"
                  value={couponForm.title}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">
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
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Min. Belanja (Rp)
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
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {couponForm.type === "percent" && (
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Maks. Potongan (Rp, opsional)
                  </label>
                  <input
                    type="number"
                    placeholder="50000"
                    value={couponForm.maxDiscount}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        maxDiscount: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Label Tiket</label>
                  <input
                    type="text"
                    placeholder="Rp 15Rb"
                    value={couponForm.badge}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, badge: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Kuota</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={couponForm.quota}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, quota: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Expired</label>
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
                    className="w-full px-2.5 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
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
                  className="w-4 h-4 accent-blue-600"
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

      {/* Modal Tambah / Edit Banner Carousel */}
      {showBannerModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#121215] border border-zinc-800 rounded-md p-6 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-4">
              {editingBannerId !== null
                ? "Edit Slide Banner"
                : "Tambah Slide Banner Baru"}
            </h3>
            <form
              onSubmit={handleSaveBanner}
              className="space-y-3 text-xs sm:text-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Game</label>
                  <select
                    value={bannerForm.game}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        game: e.target.value as BannerSlide["game"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    <option value="Genshin Impact">Genshin Impact</option>
                    <option value="Honkai Star Rail">Honkai Star Rail</option>
                    <option value="Arknights: Endfield">
                      Arknights: Endfield
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Tag Label</label>
                  <input
                    type="text"
                    required
                    placeholder="Misal: Bundle Promo"
                    value={bannerForm.tag}
                    onChange={(e) =>
                      setBannerForm({ ...bannerForm, tag: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Judul Banner</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Teyvat Archon Bundle"
                  value={bannerForm.name}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  placeholder="Isi paket atau promo singkat..."
                  value={bannerForm.subtitle}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, subtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Harga (Rp)</label>
                <input
                  type="number"
                  required
                  placeholder="795000"
                  value={bannerForm.price}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, price: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5">
                  Gambar Banner (Upload / Preset / URL)
                </label>
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                    <img
                      src={bannerForm.productImage || "/images/image.png"}
                      alt="Preview banner"
                      className="w-full h-full object-cover"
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
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
