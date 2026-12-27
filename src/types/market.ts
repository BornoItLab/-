export type CategoryId =
  | 'all'
  | 'vegetables'
  | 'fish'
  | 'grains'
  | 'fruits'
  | 'spices';

export type ViewTab = 'products' | 'shops' | 'prices';

export type StockStatus = 'in_stock' | 'limited' | 'out_of_stock';

export type PriceTrend = 'stable' | 'down' | 'up';

export interface MarketCategory {
  id: CategoryId;
  label: string;
  shortLabel: string;
  imageUrl?: string;
}

export interface Shop {
  id: string;
  name: string;
  ownerName: string;
  location: string;
  specialty: string;
  categories: Exclude<CategoryId, 'all'>[];
  phone: string;
  openHours: string;
  rating: number;
  verified: boolean;
  deliveryAvailable: boolean;
  description: string;
  imageUrl: string;
  establishedYear: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  shopId: string;
  price: number;
  previousPrice?: number;
  unit: string;
  stock: StockStatus;
  trend: PriceTrend;
  updatedAt: string;
  description: string;
  origin?: string;
  imageUrl: string;
  popularity: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  shopName: string;
  unit: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  note?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'confirmed' | 'preparing';
}
