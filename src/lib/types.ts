export type UserRole = "customer" | "artist" | "admin";

export type PreferredCategory =
  | "paintings"
  | "sculptures"
  | "drawings"
  | "limited edition prints"
  | "digital art";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  verifiedArtist?: boolean;
  /** Whether this collector has been approved by admin */
  approvedCollector?: boolean;
  mobile?: string;
  alternateMobile?: string;
  address?: string;
  preferredCategory?: PreferredCategory;
  /** ISO date string when record was created (for export filtering) */
  createdAt?: string;
}

export type ArtworkCategory =
  | "painting"
  | "sculpture"
  | "drawing"
  | "limited_edition_print"
  | "digital_art";

export type ArtworkStatus = "active" | "draft" | "sold_out";

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  description: string;
  images: string[];
  medium: string;
  dimensions: string;
  price: number;
  currency: string;
  category: ArtworkCategory;
  tags: string[];
  stock: number;
  status: ArtworkStatus;
  artistId: string;
  artistName: string;
  trendingScore: number;
  createdAt: string;
  updatedAt: string;
  views: number;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  artworkId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  artworkId: string;
  title: string;
  image: string;
  price: number;
  currency: string;
  quantity: number;
  artistName: string;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  currency: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetric {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
}

