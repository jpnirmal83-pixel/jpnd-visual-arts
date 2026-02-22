"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, useEffect, type ChangeEvent } from "react";
import { useAuth } from "../../providers";
import { mockUsers, mockArtworks, mockOrders } from "../../../lib/mockData";
import type {
  User,
  Artwork,
  ArtworkCategory,
  Order,
  OrderStatus,
  PreferredCategory,
} from "../../../lib/types";
import { readJson, writeJson } from "../../../lib/clientStorage";
import { COLLECTORS_KEY, ARTISTS_KEY } from "../../../lib/constants";
import {
  exportToExcel,
  exportToPdf,
  type ExportPeriod,
} from "../../../lib/exportAccountData";

const VERIFICATION_KEY = "jpnva_artist_verification";
const ARTWORKS_KEY = "jpnva_admin_artworks";
const APPROVED_ARTWORKS_KEY = "jpnva_approved_artworks";
const ORDERS_KEY = "jpnva_local_orders";

function initCollectors(): User[] {
  const stored = readJson<User[] | null>(COLLECTORS_KEY, null);
  if (stored && stored.length > 0) return stored;
  const seed = mockUsers.filter((u) => u.role === "customer");
  writeJson(COLLECTORS_KEY, seed);
  return seed;
}

function initArtists(): User[] {
  const stored = readJson<User[] | null>(ARTISTS_KEY, null);
  if (stored && stored.length > 0) return stored;
  const seed = mockUsers.filter((u) => u.role === "artist");
  writeJson(ARTISTS_KEY, seed);
  return seed;
}

function initArtworks(): Artwork[] {
  const stored = readJson<Artwork[] | null>(ARTWORKS_KEY, null);
  if (stored && stored.length > 0) return stored;
  writeJson(ARTWORKS_KEY, mockArtworks);
  return mockArtworks;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [collectors, setCollectors] = useState<User[]>([]);
  const [artists, setArtists] = useState<User[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [approvedArtworks, setApprovedArtworks] = useState<string[]>(
    () => readJson<string[]>(APPROVED_ARTWORKS_KEY, [])
  );
  const [editingCollector, setEditingCollector] = useState<string | null>(null);
  const [editingArtist, setEditingArtist] = useState<string | null>(null);
  const [editingArtwork, setEditingArtwork] = useState<string | null>(null);
  const [showAddCollector, setShowAddCollector] = useState(false);
  const [showAddArtist, setShowAddArtist] = useState(false);
  const [newCollectorName, setNewCollectorName] = useState("");
  const [newCollectorEmail, setNewCollectorEmail] = useState("");
  const [newCollectorMobile, setNewCollectorMobile] = useState("");
  const [newCollectorAlternateMobile, setNewCollectorAlternateMobile] = useState("");
  const [newCollectorAddress, setNewCollectorAddress] = useState("");
  const [newCollectorCategory, setNewCollectorCategory] = useState<PreferredCategory | "">("");
  const [newArtistName, setNewArtistName] = useState("");
  const [newArtistEmail, setNewArtistEmail] = useState("");
  const [newArtistMobile, setNewArtistMobile] = useState("");
  const [newArtistAlternateMobile, setNewArtistAlternateMobile] = useState("");
  const [newArtistAddress, setNewArtistAddress] = useState("");
  const [newArtistCategory, setNewArtistCategory] = useState<PreferredCategory | "">("");
  const [exportPeriod, setExportPeriod] = useState<ExportPeriod>("all");
  const [showAddArtwork, setShowAddArtwork] = useState(false);
  const [newArtworkTitle, setNewArtworkTitle] = useState("");
  const [newArtworkPrice, setNewArtworkPrice] = useState("");
  const [newArtworkStock, setNewArtworkStock] = useState("");
  const [newArtworkCategory, setNewArtworkCategory] = useState<ArtworkCategory>("painting");
  const [newArtworkArtistName, setNewArtworkArtistName] = useState("");
  const [newArtworkImage, setNewArtworkImage] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const PREFERRED_CATEGORIES: { value: PreferredCategory; label: string }[] = [
    { value: "paintings", label: "Paintings" },
    { value: "sculptures", label: "Sculptures" },
    { value: "drawings", label: "Drawings" },
    { value: "limited edition prints", label: "Limited edition prints" },
    { value: "digital art", label: "Digital art" },
  ];

  useEffect(() => {
    setCollectors(initCollectors());
    setArtists(initArtists());
    setArtworks(initArtworks());
  }, []);

  useEffect(() => {
    const local = readJson<Order[]>(ORDERS_KEY, []);
    const mockIds = new Set(mockOrders.map((o) => o.id));
    const localOnly = local.filter((o) => !mockIds.has(o.id));
    setOrders([...localOnly, ...mockOrders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  }, []);

  const verificationMap = readJson<Record<string, string>>(VERIFICATION_KEY, {});
  const pendingArtists = artists.filter(
    (u) => verificationMap[u.id] === "pending"
  );

  const revenue = useMemo(() => {
    const localOrders = readJson<{ total: number }[]>(ORDERS_KEY, []);
    const mockTotal = mockOrders.reduce((sum, o) => sum + o.total, 0);
    const localTotal = localOrders.reduce((sum, o) => sum + o.total, 0);
    return mockTotal + localTotal;
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Admin dashboard
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You must be signed in as an admin to access this page.
        </p>
        <Link
          href="/auth/admin-login"
          className="inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Go to admin login
        </Link>
      </div>
    );
  }

  const approveArtist = (id: string) => {
    const updated = { ...verificationMap, [id]: "verified" };
    writeJson(VERIFICATION_KEY, updated);
    setArtists((prev) =>
      prev.map((a) => (a.id === id ? { ...a, verifiedArtist: true } : a))
    );
  };

  const saveCollectors = (next: User[]) => {
    setCollectors(next);
    writeJson(COLLECTORS_KEY, next);
  };

  const saveArtists = (next: User[]) => {
    setArtists(next);
    writeJson(ARTISTS_KEY, next);
  };

  const saveArtworks = (next: Artwork[]) => {
    setArtworks(next);
    writeJson(ARTWORKS_KEY, next);
  };

  const addCollector = () => {
    if (!newCollectorName.trim() || !newCollectorEmail.trim()) return;
    const c: User = {
      id: `c_${Date.now()}`,
      name: newCollectorName.trim(),
      email: newCollectorEmail.trim(),
      role: "customer",
      mobile: newCollectorMobile.trim() || undefined,
      alternateMobile: newCollectorAlternateMobile.trim() || undefined,
      address: newCollectorAddress.trim() || undefined,
      preferredCategory: newCollectorCategory || undefined,
      createdAt: new Date().toISOString(),
    };
    saveCollectors([...collectors, c]);
    setNewCollectorName("");
    setNewCollectorEmail("");
    setNewCollectorMobile("");
    setNewCollectorAlternateMobile("");
    setNewCollectorAddress("");
    setNewCollectorCategory("");
    setShowAddCollector(false);
  };

  const addArtist = () => {
    if (!newArtistName.trim() || !newArtistEmail.trim()) return;
    const a: User = {
      id: `a_${Date.now()}`,
      name: newArtistName.trim(),
      email: newArtistEmail.trim(),
      role: "artist",
      verifiedArtist: false,
      mobile: newArtistMobile.trim() || undefined,
      alternateMobile: newArtistAlternateMobile.trim() || undefined,
      address: newArtistAddress.trim() || undefined,
      preferredCategory: newArtistCategory || undefined,
      createdAt: new Date().toISOString(),
    };
    saveArtists([...artists, a]);
    setNewArtistName("");
    setNewArtistEmail("");
    setNewArtistMobile("");
    setNewArtistAlternateMobile("");
    setNewArtistAddress("");
    setNewArtistCategory("");
    setShowAddArtist(false);
  };

  const updateCollector = (
    id: string,
    updates: { name: string; email: string; mobile?: string; alternateMobile?: string; address?: string; preferredCategory?: PreferredCategory }
  ) => {
    saveCollectors(
      collectors.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      )
    );
    setEditingCollector(null);
  };

  const updateArtist = (
    id: string,
    updates: { name: string; email: string; mobile?: string; alternateMobile?: string; address?: string; preferredCategory?: PreferredCategory }
  ) => {
    saveArtists(
      artists.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      )
    );
    setEditingArtist(null);
  };

  const deleteCollector = (id: string) => {
    if (confirm("Delete this collector?")) saveCollectors(collectors.filter((c) => c.id !== id));
  };

  const deleteArtist = (id: string) => {
    if (confirm("Delete this artist?")) saveArtists(artists.filter((a) => a.id !== id));
  };

  const approveCollector = (id: string) => {
    saveCollectors(
      collectors.map((c) =>
        c.id === id ? { ...c, approvedCollector: true } : c
      )
    );
  };

  const approveArtwork = (id: string) => {
    const next = approvedArtworks.includes(id)
      ? approvedArtworks.filter((x) => x !== id)
      : [...approvedArtworks, id];
    setApprovedArtworks(next);
    writeJson(APPROVED_ARTWORKS_KEY, next);
  };

  const updateArtwork = (id: string, updates: Partial<Artwork>) => {
    saveArtworks(
      artworks.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    setEditingArtwork(null);
  };

  const deleteArtwork = (id: string) => {
    if (confirm("Delete this artwork?")) saveArtworks(artworks.filter((a) => a.id !== id));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const local = readJson<Order[]>(ORDERS_KEY, []);
    const idx = local.findIndex((o) => o.id === orderId);
    if (idx < 0) return;
    const now = new Date().toISOString();
    const next = local.map((o) =>
      o.id === orderId ? { ...o, status, updatedAt: now } : o
    );
    writeJson(ORDERS_KEY, next);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: now } : o
      )
    );
  };

  const deleteOrder = (orderId: string) => {
    if (!confirm("Delete this order? This cannot be undone.")) return;
    const local = readJson<Order[]>(ORDERS_KEY, []);
    const next = local.filter((o) => o.id !== orderId);
    writeJson(ORDERS_KEY, next);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (expandedOrderId === orderId) setExpandedOrderId(null);
  };

  const handleArtworkImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewArtworkImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addArtwork = () => {
    if (!newArtworkTitle.trim() || !newArtworkPrice.trim() || !newArtworkArtistName.trim()) {
      return;
    }
    const now = new Date().toISOString();
    const priceNumber = Number(newArtworkPrice) || 0;
    const stockNumber = Number(newArtworkStock) || 1;
    const id = `admin_art_${Date.now()}`;
    const slug = newArtworkTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const image = newArtworkImage || "/artworks/golden-hour-1.svg";

    const art: Artwork = {
      id,
      slug: slug || id,
      title: newArtworkTitle.trim(),
      description: "",
      images: [image],
      medium: "Mixed media",
      dimensions: "Varies",
      price: priceNumber,
      currency: "USD",
      category: newArtworkCategory,
      tags: [],
      stock: stockNumber,
      status: "active",
      artistId: "admin_manual",
      artistName: newArtworkArtistName.trim(),
      trendingScore: 0,
      createdAt: now,
      updatedAt: now,
      views: 0,
      totalSales: 0,
      averageRating: 0,
      reviewCount: 0,
    };

    saveArtworks([...artworks, art]);
    setShowAddArtwork(false);
    setNewArtworkTitle("");
    setNewArtworkPrice("");
    setNewArtworkStock("");
    setNewArtworkCategory("painting");
    setNewArtworkArtistName("");
    setNewArtworkImage("");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Admin dashboard
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Manage users, verification, artworks and revenue.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Users</p>
          <p className="mt-2 text-lg font-semibold">
            {collectors.length + artists.length}
          </p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Pending artists
          </p>
          <p className="mt-2 text-lg font-semibold">{pendingArtists.length}</p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Revenue</p>
          <p className="mt-2 text-lg font-semibold">
            ${revenue.toLocaleString()} USD
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-base font-semibold tracking-tight">
          Export Create Account data
        </h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Download collectors and artists (from Create Account sign-ups) as Excel or PDF.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={exportPeriod}
            onChange={(e) => setExportPeriod(e.target.value as ExportPeriod)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="all">All time</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <button
            type="button"
            onClick={() => exportToExcel(collectors, artists, exportPeriod)}
            className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
          >
            Download Excel
          </button>
          <button
            type="button"
            onClick={() => exportToPdf(collectors, artists, exportPeriod)}
            className="rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
          >
            Download PDF
          </button>
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-base font-semibold tracking-tight">
          Order tracking
        </h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          View placed orders after payment and update delivery status.
        </p>
        {orders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            No orders placed yet.
          </p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderTrackingCard
                key={order.id}
                order={order}
                isLocal={order.id.startsWith("lo_")}
                isExpanded={expandedOrderId === order.id}
                onToggleExpand={() =>
                  setExpandedOrderId((id) => (id === order.id ? null : order.id))
                }
                onStatusChange={updateOrderStatus}
                onDelete={deleteOrder}
                artworks={artworks}
                mockArtworks={mockArtworks}
              />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold tracking-tight">
            Browse artworks (admin)
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            View and manage all artworks listed on the platform.
          </p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold tracking-tight">
            Collectors
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Manage collector accounts.
          </p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold tracking-tight">Artists</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Oversee artist profiles and verification.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold tracking-tight">
            Approve artists
          </h2>
          {pendingArtists.length === 0 ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              No pending artist verification requests.
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              {pendingArtists.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-medium">{a.name}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {a.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => approveArtist(a.id)}
                    className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    Approve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight">
              Manage collectors
            </h2>
            <button
              type="button"
              onClick={() => setShowAddCollector(!showAddCollector)}
              className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Add collector
            </button>
          </div>

          {showAddCollector && (
            <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
              <div className="flex flex-wrap gap-2">
                <input
                  value={newCollectorName}
                  onChange={(e) => setNewCollectorName(e.target.value)}
                  placeholder="Name"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  value={newCollectorEmail}
                  onChange={(e) => setNewCollectorEmail(e.target.value)}
                  placeholder="Email"
                  type="email"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  value={newCollectorMobile}
                  onChange={(e) => setNewCollectorMobile(e.target.value)}
                  placeholder="Mobile no"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  value={newCollectorAlternateMobile}
                  onChange={(e) => setNewCollectorAlternateMobile(e.target.value)}
                  placeholder="Alternate mobile no"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <textarea
                value={newCollectorAddress}
                onChange={(e) => setNewCollectorAddress(e.target.value)}
                placeholder="Address"
                className="w-full min-h-[60px] rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <select
                value={newCollectorCategory}
                onChange={(e) => setNewCollectorCategory(e.target.value as PreferredCategory | "")}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">Preferred category</option>
                {PREFERRED_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addCollector}
                  disabled={!newCollectorName.trim() || !newCollectorEmail.trim()}
                  className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddCollector(false);
                    setNewCollectorName("");
                    setNewCollectorEmail("");
                    setNewCollectorMobile("");
                    setNewCollectorAlternateMobile("");
                    setNewCollectorAddress("");
                    setNewCollectorCategory("");
                  }}
                  className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2 text-sm">
            {collectors.map((u) =>
              editingCollector === u.id ? (
                <CollectorEditRow
                  key={u.id}
                  user={u}
                  onSave={(updates) => updateCollector(u.id, updates)}
                  onCancel={() => setEditingCollector(null)}
                  preferredCategories={PREFERRED_CATEGORIES}
                />
              ) : (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-medium">{u.name}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {u.email}
                    </p>
                    {u.mobile && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500">
                        {u.mobile}
                        {u.alternateMobile ? ` · ${u.alternateMobile}` : ""}
                      </p>
                    )}
                    {u.address && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500 truncate max-w-[200px]" title={u.address}>
                        {u.address}
                      </p>
                    )}
                    {u.preferredCategory && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500 capitalize">
                        {u.preferredCategory}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => approveCollector(u.id)}
                      disabled={!!u.approvedCollector}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        u.approvedCollector
                          ? "border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-200"
                          : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                      }`}
                    >
                      {u.approvedCollector ? "Approved" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCollector(u.id)}
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCollector(u.id)}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight">
              Manage artists
            </h2>
            <button
              type="button"
              onClick={() => setShowAddArtist(!showAddArtist)}
              className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Add artist
            </button>
          </div>

          {showAddArtist && (
            <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
              <div className="flex flex-wrap gap-2">
                <input
                  value={newArtistName}
                  onChange={(e) => setNewArtistName(e.target.value)}
                  placeholder="Name"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  value={newArtistEmail}
                  onChange={(e) => setNewArtistEmail(e.target.value)}
                  placeholder="Email"
                  type="email"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  value={newArtistMobile}
                  onChange={(e) => setNewArtistMobile(e.target.value)}
                  placeholder="Mobile no"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  value={newArtistAlternateMobile}
                  onChange={(e) => setNewArtistAlternateMobile(e.target.value)}
                  placeholder="Alternate mobile no"
                  className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <textarea
                value={newArtistAddress}
                onChange={(e) => setNewArtistAddress(e.target.value)}
                placeholder="Address"
                className="w-full min-h-[60px] rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <select
                value={newArtistCategory}
                onChange={(e) => setNewArtistCategory(e.target.value as PreferredCategory | "")}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">Preferred category</option>
                {PREFERRED_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addArtist}
                  disabled={!newArtistName.trim() || !newArtistEmail.trim()}
                  className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddArtist(false);
                    setNewArtistName("");
                    setNewArtistEmail("");
                    setNewArtistMobile("");
                    setNewArtistAlternateMobile("");
                    setNewArtistAddress("");
                    setNewArtistCategory("");
                  }}
                  className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2 text-sm">
            {artists.map((u) =>
              editingArtist === u.id ? (
                <ArtistEditRow
                  key={u.id}
                  user={u}
                  onSave={(updates) => updateArtist(u.id, updates)}
                  onCancel={() => setEditingArtist(null)}
                  preferredCategories={PREFERRED_CATEGORIES}
                />
              ) : (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-medium">{u.name}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {u.email}
                    </p>
                    {u.mobile && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500">
                        {u.mobile}
                        {u.alternateMobile ? ` · ${u.alternateMobile}` : ""}
                      </p>
                    )}
                    {u.address && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500 truncate max-w-[200px]" title={u.address}>
                        {u.address}
                      </p>
                    )}
                    {u.preferredCategory && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-500 capitalize">
                        {u.preferredCategory}
                      </p>
                    )}
                    {u.verifiedArtist && (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        Verified
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!u.verifiedArtist && (
                      <button
                        type="button"
                        onClick={() => approveArtist(u.id)}
                        className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingArtist(u.id)}
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteArtist(u.id)}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Manage artworks & artists
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Approve, edit or delete artworks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddArtwork(!showAddArtwork)}
            className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Add artwork
          </button>
        </div>

        {showAddArtwork && (
          <div className="mt-3 space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
            <div className="flex flex-wrap gap-2">
              <input
                value={newArtworkTitle}
                onChange={(e) => setNewArtworkTitle(e.target.value)}
                placeholder="Artwork title"
                className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                value={newArtworkArtistName}
                onChange={(e) => setNewArtworkArtistName(e.target.value)}
                placeholder="Artist name"
                className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={newArtworkPrice}
                onChange={(e) => setNewArtworkPrice(e.target.value)}
                placeholder="Price (USD)"
                type="number"
                className="w-32 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                value={newArtworkStock}
                onChange={(e) => setNewArtworkStock(e.target.value)}
                placeholder="Stock"
                type="number"
                className="w-24 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <select
                value={newArtworkCategory}
                onChange={(e) => setNewArtworkCategory(e.target.value as ArtworkCategory)}
                className="min-w-[140px] rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="painting">Painting</option>
                <option value="sculpture">Sculpture</option>
                <option value="drawing">Drawing</option>
                <option value="limited_edition_print">Limited edition print</option>
                <option value="digital_art">Digital art</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Upload artwork image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleArtworkImageChange}
                className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-full file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-50 hover:file:bg-zinc-800 dark:text-zinc-300 dark:file:bg-zinc-50 dark:file:text-zinc-900 dark:hover:file:bg-zinc-200"
              />
              {newArtworkImage && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Image selected. It will be stored with this artwork.
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={addArtwork}
                disabled={!newArtworkTitle.trim() || !newArtworkPrice.trim() || !newArtworkArtistName.trim()}
                className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
              >
                Save artwork
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddArtwork(false);
                  setNewArtworkTitle("");
                  setNewArtworkPrice("");
                  setNewArtworkStock("");
                  setNewArtworkCategory("painting");
                  setNewArtworkArtistName("");
                  setNewArtworkImage("");
                }}
                className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-3 space-y-2 text-sm">
          {artworks.map((a) =>
            editingArtwork === a.id ? (
              <ArtworkEditRow
                key={a.id}
                artwork={a}
                onSave={(updates) => updateArtwork(a.id, updates)}
                onCancel={() => setEditingArtwork(null)}
              />
            ) : (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900">
                    <Image
                      src={a.images[0]}
                      alt={a.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {a.category.replace(/_/g, " ")} · {a.artistName}
                    </p>
                    <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      ${a.price.toLocaleString()} {a.currency}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-500">
                      {approvedArtworks.includes(a.id) ? "Approved" : "Pending approval"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => approveArtwork(a.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      approvedArtworks.includes(a.id)
                        ? "border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-200"
                        : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {approvedArtworks.includes(a.id) ? "Approved" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingArtwork(a.id)}
                    className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteArtwork(a.id)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}

function orderStatusBadge(status: Order["status"]) {
  const base =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium";
  switch (status) {
    case "delivered":
      return `${base} border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200`;
    case "paid":
      return `${base} border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-200`;
    case "shipped":
      return `${base} border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200`;
    case "cancelled":
      return `${base} border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200`;
    default:
      return `${base} border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200`;
  }
}

function OrderTrackingCard({
  order,
  isLocal,
  isExpanded,
  onToggleExpand,
  onStatusChange,
  onDelete,
  artworks,
  mockArtworks,
}: {
  order: Order;
  isLocal: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
  onDelete: (orderId: string) => void;
  artworks: Artwork[];
  mockArtworks: Artwork[];
}) {
  const artworkMap = new Map(artworks.map((a) => [a.id, a]));
  for (const a of mockArtworks) {
    if (!artworkMap.has(a.id)) artworkMap.set(a.id, a);
  }
  const getImage = (artworkId: string) =>
    artworkMap.get(artworkId)?.images?.[0] ?? "/artworks/golden-hour-2.svg";

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
      <button
        type="button"
        onClick={onToggleExpand}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold">{order.id}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {new Date(order.createdAt).toLocaleString()} · {order.items.length} item
            {order.items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={orderStatusBadge(order.status)}>{order.status}</span>
          <p className="text-sm font-semibold">
            ${order.total.toLocaleString()} {order.currency}
          </p>
          <span className="text-zinc-400">
            {isExpanded ? "▼" : "▶"}
          </span>
        </div>
      </button>
      {isExpanded && (
        <div className="border-t border-zinc-200 px-4 py-3 dark:border-zinc-700">
          <div className="space-y-3">
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Items
              </p>
              {order.items.map((i) => (
                <div
                  key={i.id}
                  className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                    <Image
                      src={getImage(i.artworkId)}
                      alt={i.artworkTitle}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.artworkTitle}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Qty {i.quantity} × ${i.price.toLocaleString()}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    ${(i.price * i.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            {isLocal && order.status !== "cancelled" && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  Update status:
                </span>
                {(["paid", "shipped", "delivered"] as OrderStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onStatusChange(order.id, s)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      order.status === s
                        ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                        : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {s}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onStatusChange(order.id, "cancelled")}
                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
                >
                  Cancel
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Link
                href={`/orders/${order.id}`}
                className="text-xs font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                View full order details →
              </Link>
              {isLocal && (
                <button
                  type="button"
                  onClick={() => onDelete(order.id)}
                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CollectorEditRow({
  user,
  onSave,
  onCancel,
  preferredCategories,
}: {
  user: User;
  onSave: (updates: { name: string; email: string; mobile?: string; alternateMobile?: string; address?: string; preferredCategory?: PreferredCategory }) => void;
  onCancel: () => void;
  preferredCategories: { value: PreferredCategory; label: string }[];
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [mobile, setMobile] = useState(user.mobile ?? "");
  const [alternateMobile, setAlternateMobile] = useState(user.alternateMobile ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [preferredCategory, setPreferredCategory] = useState<PreferredCategory | "">(user.preferredCategory ?? "");
  return (
    <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Mobile no"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          value={alternateMobile}
          onChange={(e) => setAlternateMobile(e.target.value)}
          placeholder="Alternate mobile no"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      <textarea
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Address"
        className="w-full min-h-[60px] rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <select
        value={preferredCategory}
        onChange={(e) => setPreferredCategory(e.target.value as PreferredCategory | "")}
        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="">Preferred category</option>
        {preferredCategories.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSave({ name: name.trim(), email: email.trim(), mobile: mobile.trim() || undefined, alternateMobile: alternateMobile.trim() || undefined, address: address.trim() || undefined, preferredCategory: preferredCategory || undefined })}
          className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function ArtistEditRow({
  user,
  onSave,
  onCancel,
  preferredCategories,
}: {
  user: User;
  onSave: (updates: { name: string; email: string; mobile?: string; alternateMobile?: string; address?: string; preferredCategory?: PreferredCategory }) => void;
  onCancel: () => void;
  preferredCategories: { value: PreferredCategory; label: string }[];
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [mobile, setMobile] = useState(user.mobile ?? "");
  const [alternateMobile, setAlternateMobile] = useState(user.alternateMobile ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [preferredCategory, setPreferredCategory] = useState<PreferredCategory | "">(user.preferredCategory ?? "");
  return (
    <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Mobile no"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          value={alternateMobile}
          onChange={(e) => setAlternateMobile(e.target.value)}
          placeholder="Alternate mobile no"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      <textarea
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Address"
        className="w-full min-h-[60px] rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <select
        value={preferredCategory}
        onChange={(e) => setPreferredCategory(e.target.value as PreferredCategory | "")}
        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="">Preferred category</option>
        {preferredCategories.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSave({ name: name.trim(), email: email.trim(), mobile: mobile.trim() || undefined, alternateMobile: alternateMobile.trim() || undefined, address: address.trim() || undefined, preferredCategory: preferredCategory || undefined })}
          className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function ArtworkEditRow({
  artwork,
  onSave,
  onCancel,
}: {
  artwork: Artwork;
  onSave: (updates: Partial<Artwork>) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(artwork.title);
  const [price, setPrice] = useState(String(artwork.price));
  const [stock, setStock] = useState(String(artwork.stock));
  const [category, setCategory] = useState<ArtworkCategory>(artwork.category);
  const categories: { value: ArtworkCategory; label: string }[] = [
    { value: "painting", label: "Painting" },
    { value: "sculpture", label: "Sculpture" },
    { value: "drawing", label: "Drawing" },
    { value: "limited_edition_print", label: "Limited edition print" },
    { value: "digital_art", label: "Digital art" },
  ];
  return (
    <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <div className="flex flex-wrap gap-2">
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          type="number"
          className="w-24 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          type="number"
          className="w-20 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ArtworkCategory)}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              title: title.trim(),
              price: Number(price) || artwork.price,
              stock: Number(stock) ?? artwork.stock,
              category,
            })
          }
          className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
