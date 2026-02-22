"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, User } from "../lib/types";
import { mockUsers } from "../lib/mockData";
import { readJson, writeJson } from "../lib/clientStorage";

type AuthState = {
  user: User | null;
  signInAsCustomer: () => void;
  signInAsArtist: () => void;
  signInAsAdmin: () => void;
  signOut: () => void;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (artworkId: string) => void;
  setQuantity: (artworkId: string, quantity: number) => void;
  clear: () => void;
  subtotal: number;
};

type WishlistState = {
  ids: string[];
  toggle: (artworkId: string) => void;
  has: (artworkId: string) => boolean;
  clear: () => void;
};

const AUTH_KEY = "jpnva_auth_user_id";
const CART_KEY = "jpnva_cart";
const WISHLIST_KEY = "jpnva_wishlist";

const AuthContext = createContext<AuthState | undefined>(undefined);
const CartContext = createContext<CartState | undefined>(undefined);
const WishlistContext = createContext<WishlistState | undefined>(undefined);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    const userId = readJson<string | null>(AUTH_KEY, null);
    if (userId) {
      const found = mockUsers.find((u) => u.id === userId) ?? null;
      setUser(found);
    }
    setCart(readJson<CartItem[]>(CART_KEY, []));
    setWishlistIds(readJson<string[]>(WISHLIST_KEY, []));
  }, []);

  useEffect(() => {
    writeJson(AUTH_KEY, user?.id ?? null);
  }, [user]);

  useEffect(() => {
    writeJson(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeJson(WISHLIST_KEY, wishlistIds);
  }, [wishlistIds]);

  const authValue: AuthState = useMemo(() => {
    const signIn = (id: string) => {
      const found = mockUsers.find((u) => u.id === id) ?? null;
      setUser(found);
    };

    return {
      user,
      signInAsCustomer: () => signIn("u_customer_1"),
      signInAsArtist: () => signIn("u_artist_1"),
      signInAsAdmin: () => signIn("u_admin"),
      signOut: () => setUser(null),
    };
  }, [user]);

  const cartValue: CartState = useMemo(() => {
    const addItem: CartState["addItem"] = (item, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((p) => p.artworkId === item.artworkId);
        if (!existing) return [...prev, { ...item, quantity }];
        return prev.map((p) =>
          p.artworkId === item.artworkId
            ? { ...p, quantity: p.quantity + quantity }
            : p
        );
      });
    };

    const removeItem: CartState["removeItem"] = (artworkId) => {
      setCart((prev) => prev.filter((p) => p.artworkId !== artworkId));
    };

    const setQuantity: CartState["setQuantity"] = (artworkId, quantity) => {
      setCart((prev) =>
        prev
          .map((p) => (p.artworkId === artworkId ? { ...p, quantity } : p))
          .filter((p) => p.quantity > 0)
      );
    };

    const clear = () => setCart([]);

    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return { items: cart, addItem, removeItem, setQuantity, clear, subtotal };
  }, [cart]);

  const wishlistValue: WishlistState = useMemo(() => {
    const toggle = (artworkId: string) => {
      setWishlistIds((prev) =>
        prev.includes(artworkId)
          ? prev.filter((x) => x !== artworkId)
          : [...prev, artworkId]
      );
    };
    const has = (artworkId: string) => wishlistIds.includes(artworkId);
    const clear = () => setWishlistIds([]);
    return { ids: wishlistIds, toggle, has, clear };
  }, [wishlistIds]);

  return (
    <AuthContext.Provider value={authValue}>
      <CartContext.Provider value={cartValue}>
        <WishlistContext.Provider value={wishlistValue}>
          {children}
        </WishlistContext.Provider>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AppProviders");
  return ctx;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within AppProviders");
  return ctx;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within AppProviders");
  return ctx;
}

