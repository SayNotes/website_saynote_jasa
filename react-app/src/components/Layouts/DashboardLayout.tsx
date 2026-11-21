"use client";

import React, { useState, useEffect } from "react";
import DashboardSidebar from "@/components/Blocks/DashboardSidebar";
import DashboardNavbar from "@/components/Blocks/DashboardNavbar";
import DashboardStats from "@/components/Blocks/DashboardStats";
import DashboardTable, { DashboardUser } from "@/components/Blocks/DashboardTable";
import DashboardChart from "@/components/Blocks/DashboardChart";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Save,
  Gamepad2,
  Lock,
  Pencil,
  Download,
  Star,
  Upload,
} from "lucide-react";
import {
  useAppDispatch,
  useAppSelector,
  addProduct,
  updateProduct,
  deleteProduct,
  updateStoreConfig,
  ManagedProduct,
  StoreConfigState,
} from "@/store/ReduxProvider";
import { gameCategoriesMap } from "@/data/products";
import { InstantLink as Link } from "@/context/InstantNav";

interface OrderItem {
  id: string;
  customer: string;
  uid: string;
  game: string;
  item: string;
  amount: number;
  status: "Completed" | "Pending" | "Cancelled";
  date: string;
}

const initialOrders: OrderItem[] = [
  {
    id: "ORD-901",
    customer: "Sultan Andara",
    uid: "801234912 (Asia)",
    game: "Honkai Star Rail",
    item: "6480 + 1600 Oneiric Shard",
    amount: 1490000,
    status: "Completed",
    date: "Hari ini, 14:20",
  },
  {
    id: "ORD-902",
    customer: "Endministrator",
    uid: "550192831 (Global)",
    game: "Arknights: Endfield",
    item: "Originium Prime Bundle XL",
    amount: 750000,
    status: "Pending",
    date: "Hari ini, 13:45",
  },
  {
    id: "ORD-903",
    customer: "Traveler Lumine",
    uid: "819203844 (Asia)",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    amount: 75000,
    status: "Completed",
    date: "Hari ini, 12:10",
  },
  {
    id: "ORD-904",
    customer: "Perlica Talos",
    uid: "550998123 (Global)",
    game: "Arknights: Endfield",
    item: "Talos-II Pioneer Pass",
    amount: 79000,
    status: "Completed",
    date: "Kemarin, 21:15",
  },
  {
    id: "ORD-905",
    customer: "Kafka Hunter",
    uid: "805512390 (Asia)",
    game: "Honkai Star Rail",
    item: "Express Supply Pass",
    amount: 75000,
    status: "Cancelled",
    date: "Kemarin, 19:00",
  },
];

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
    url: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
  },
  { label: "Default Item", url: "/images/image.png" },
];

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const DashboardLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const products = useAppSelector((s) => s.catalog.products);
  const globalConfig = useAppSelector((s) => s.catalog.config);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const [orders, setOrders] = useState<OrderItem[]>(initialOrders);
  const [users, setUsers] = useState<DashboardUser[]>(initialUsers);

  const [orderGameFilter, setOrderGameFilter] = useState("Semua");
  const [orderStatusFilter, setOrderStatusFilter] = useState("Semua");
  const [productGameFilter, setProductGameFilter] = useState("Semua");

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
  }>({
    name: "",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: "",
    stock: 100,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: false,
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
      image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
      popular: false,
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
    };

    if (editingProductId !== null) {
      dispatch(updateProduct(payload));
    } else {
      dispatch(addProduct(payload));
    }

    setShowProductModal(false);
    setActiveTab("products");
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
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    );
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
                            <Star className="w-3 h-3 fill-current" />
                          </button>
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
        </main>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#121215] border border-zinc-800 rounded-md p-6 max-w-md w-full shadow-2xl">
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
    </div>
  );
};

export default DashboardLayout;
