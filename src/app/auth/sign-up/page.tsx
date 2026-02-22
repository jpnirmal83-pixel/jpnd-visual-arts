"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Palette } from "lucide-react";
import { useState, useEffect, Suspense, type ChangeEvent } from "react";
import { readJson, writeJson } from "../../../lib/clientStorage";
import { COLLECTORS_KEY, ARTISTS_KEY } from "../../../lib/constants";
import type { User, PreferredCategory, Artwork, ArtworkCategory } from "../../../lib/types";
import { mockArtworks } from "../../../lib/mockData";

type RoleChoice = "customer" | "artist";
const ARTWORKS_KEY = "jpnva_admin_artworks";

function SignUpInner() {
  const params = useSearchParams();
  const [initialRole, setInitialRole] = useState<RoleChoice>("customer");

  useEffect(() => {
    const fromQuery = params.get("role") as RoleChoice | null;
    setInitialRole(fromQuery ?? "customer");
  }, [params]);

  const [role, setRole] = useState<RoleChoice>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [alternateMobile, setAlternateMobile] = useState("");
  const [address, setAddress] = useState("");
  const [categoryPreference, setCategoryPreference] = useState<
    "" | PreferredCategory
  >("");
  const [artistArtworkTitle, setArtistArtworkTitle] = useState("");
  const [artistArtworkPrice, setArtistArtworkPrice] = useState("");
  const [artistArtworkStock, setArtistArtworkStock] = useState("");
  const [artistArtworkImage, setArtistArtworkImage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleArtistImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setArtistArtworkImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const mapPreferredToArtworkCategory = (
    pref: PreferredCategory | ""
  ): ArtworkCategory => {
    switch (pref) {
      case "paintings":
        return "painting";
      case "sculptures":
        return "sculpture";
      case "drawings":
        return "drawing";
      case "limited edition prints":
        return "limited_edition_print";
      case "digital art":
        return "digital_art";
      default:
        return "painting";
    }
  };

  const submit = () => {
    if (!canSubmit) return;
    const key = role === "customer" ? COLLECTORS_KEY : ARTISTS_KEY;
    const existing = readJson<User[]>(key, []);
    const newUser: User = {
      id: `${role === "customer" ? "c" : "a"}_${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role: role === "customer" ? "customer" : "artist",
      mobile: mobile.trim() || undefined,
      alternateMobile: alternateMobile.trim() || undefined,
      address: address.trim() || undefined,
      preferredCategory: categoryPreference || undefined,
      ...(role === "artist" && { verifiedArtist: false }),
      createdAt: new Date().toISOString(),
    };
    writeJson(key, [...existing, newUser]);

    if (role === "artist") {
      const existingArtworksOrNull = readJson<Artwork[] | null>(ARTWORKS_KEY, null);
      const baseArtworks =
        existingArtworksOrNull && existingArtworksOrNull.length > 0
          ? existingArtworksOrNull
          : mockArtworks;

      if (artistArtworkTitle.trim()) {
        const now = new Date().toISOString();
        const id = `admin_art_${Date.now()}`;
        const slug = artistArtworkTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const priceNumber = Number(artistArtworkPrice) || 0;
        const stockNumber = Number(artistArtworkStock) || 1;
        const category = mapPreferredToArtworkCategory(categoryPreference || "");
        const image = artistArtworkImage || "/artworks/golden-hour-1.svg";

        const newArtwork: Artwork = {
          id,
          slug: slug || id,
          title: artistArtworkTitle.trim(),
          description: `New artwork by ${newUser.name}`,
          images: [image],
          medium: categoryPreference || "Mixed media",
          dimensions: "Varies",
          price: priceNumber,
          currency: "USD",
          category,
          tags: [],
          stock: stockNumber,
          status: "active",
          artistId: newUser.id,
          artistName: newUser.name,
          trendingScore: 0,
          createdAt: now,
          updatedAt: now,
          views: 0,
          totalSales: 0,
          averageRating: 0,
          reviewCount: 0,
        };

        writeJson(ARTWORKS_KEY, [...baseArtworks, newArtwork]);
      }
    }

    setSuccessMessage("Account Created Successfully");
    reset();
  };

  const canSubmit =
    name.trim() &&
    email.trim() &&
    password.length >= 6 &&
    mobile.trim() &&
    address.trim() &&
    categoryPreference !== "" &&
    acceptedTerms;

  const reset = () => {
    setRole(initialRole);
    setName("");
    setEmail("");
    setPassword("");
    setMobile("");
    setAlternateMobile("");
    setAddress("");
    setCategoryPreference("");
    setArtistArtworkTitle("");
    setArtistArtworkPrice("");
    setArtistArtworkStock("");
    setArtistArtworkImage(null);
    setSuccessMessage("");
    setAcceptedTerms(false);
  };

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 via-pink-500 to-amber-400 text-white shadow-sm">
          <Palette className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Create your account
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Choose whether you’re collecting art or selling as an artist.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <button
          type="button"
          onClick={() => setRole("customer")}
          className={`rounded-2xl border px-3 py-2 text-xs font-medium ${
            role === "customer"
              ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
              : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          }`}
        >
          I’m a collector
        </button>
        <button
          type="button"
          onClick={() => setRole("artist")}
          className={`rounded-2xl border px-3 py-2 text-xs font-medium ${
            role === "artist"
              ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
              : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          }`}
        >
          I’m an artist
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          type="email"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 chars)"
          type="password"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Mobile number"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          value={alternateMobile}
          onChange={(e) => setAlternateMobile(e.target.value)}
          placeholder="Alternate mobile no"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Address"
          className="min-h-[80px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
        />
        <select
          value={categoryPreference}
          onChange={(e) =>
            setCategoryPreference(
              e.target.value as
                | ""
                | "paintings"
                | "sculptures"
                | "drawings"
                | "limited edition prints"
                | "digital art"
            )
          }
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <option value="">Preferred category</option>
          <option value="paintings">Paintings</option>
          <option value="sculptures">Sculptures</option>
          <option value="drawings">Drawings</option>
          <option value="limited edition prints">Limited edition prints</option>
          <option value="digital art">Digital art</option>
        </select>

        {role === "artist" && (
          <div className="space-y-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-3 text-xs dark:border-zinc-700 dark:bg-zinc-900 sm:text-sm">
            <p className="font-medium text-zinc-800 dark:text-zinc-100">
              Add your first artwork for admin approval
            </p>
            <input
              value={artistArtworkTitle}
              onChange={(e) => setArtistArtworkTitle(e.target.value)}
              placeholder="Artwork title"
              className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
            <div className="flex flex-wrap gap-2">
              <input
                value={artistArtworkPrice}
                onChange={(e) => setArtistArtworkPrice(e.target.value)}
                placeholder="Price (USD)"
                type="number"
                className="min-w-[120px] flex-1 rounded-2xl border border-zinc-200 bg-white px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <input
                value={artistArtworkStock}
                onChange={(e) => setArtistArtworkStock(e.target.value)}
                placeholder="Stock"
                type="number"
                className="min-w-[100px] flex-1 rounded-2xl border border-zinc-200 bg-white px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                Upload artwork image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleArtistImageChange}
                className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-full file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-50 hover:file:bg-zinc-800 dark:text-zinc-300 dark:file:bg-zinc-50 dark:file:text-zinc-900 dark:hover:file:bg-zinc-200"
              />
              {artistArtworkImage && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Image selected. It will be created for admin approval.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-400 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
        <span className="text-zinc-700 dark:text-zinc-300">
          I agree to the{" "}
          <span className="font-medium">Terms and Conditions</span> and{" "}
          <span className="font-medium">Privacy Policy</span> of JPND Visual Art.
          I understand that my account information will be used in accordance
          with these policies and that I must comply with the marketplace rules
          for collectors and artists.
        </span>
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={submit}
          className={`w-full rounded-full px-5 py-2.5 text-sm font-medium shadow-sm ${
            canSubmit
              ? "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              : "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          Create account
        </button>
        <button
          type="button"
          onClick={reset}
          className="w-full rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Reset
        </button>
      </div>

      {successMessage && (
        <p className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {successMessage}
        </p>
      )}

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/auth/sign-in"
          className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="text-sm text-zinc-500">Loading…</div>}>
      <SignUpInner />
    </Suspense>
  );
}

