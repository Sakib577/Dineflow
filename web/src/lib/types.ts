export type Role =
  | 'SUPER_ADMIN'
  | 'OWNER'
  | 'MANAGER'
  | 'CASHIER'
  | 'CHEF'
  | 'WAITER'
  | 'RIDER';

export type SubscriptionTier = 'STARTER' | 'PRO' | 'ENTERPRISE';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED';
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'NEEDS_CLEANING';
export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
export type OrderStatus =
  | 'PENDING'
  | 'COOKING'
  | 'READY'
  | 'SERVED'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';
export type PaymentMethod = 'CASH' | 'ONLINE';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  monthlyPrice: string | number;
  maxTables: number;
  maxStaff: number;
  commissionRate: string | number;
  features: Record<string, boolean>;
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  address: string;
  phone: string;
  currencySymbol: string;
  vatPercentage: string | number;
  defaultDeliveryFee: string | number;
  planId: string;
  plan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  subscriptionEndsAt: string;
  isActive: boolean;
  _count?: {
    users: number;
    tables: number;
    orders: number;
  };
}

export interface AuthUser {
  id: string;
  restaurantId: string | null;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface TableRecord {
  id: string;
  restaurantId: string;
  tableNumber: string;
  floorName: string;
  capacity: number;
  qrToken: string;
  status: TableStatus;
}

export interface MenuVariant {
  name: string;
  priceDelta: number;
}

export interface MenuAddon {
  name: string;
  price: number;
}

export interface CategoryRecord {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { menuItems: number };
  menuItems?: MenuItemRecord[];
}

export interface MenuItemRecord {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description?: string | null;
  price: string | number;
  costPrice: string | number;
  imageUrl?: string | null;
  isVeg: boolean;
  isAvailable: boolean;
  prepTimeMins: number;
  variants: MenuVariant[];
  addons: MenuAddon[];
  category?: { id: string; name: string };
}

export interface OrderItemSnapshot {
  id: string;
  itemNameSnapshot: string;
  quantity: number;
  unitPrice: number | string;
  selectedVariant?: MenuVariant | null;
  selectedAddons?: MenuAddon[];
  specialNotes?: string | null;
  isPrepared: boolean;
}

export interface TrackedOrder {
  id: string;
  orderNumber: string;
  orderType: OrderType;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryOtp?: string | null;
  estimatedPrepMins: number;
  createdAt: string;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    phone: string;
    currencySymbol: string;
  };
  table?: { tableNumber: string; floorName: string } | null;
  items: OrderItemSnapshot[];
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: string;
  amount: string | number;
  expenseDate: string;
  notes?: string | null;
}

export interface DailyClosingReport {
  id: string;
  reportDate: string;
  totalOrders: number;
  cancelledOrders: number;
  cashSales: string | number;
  onlineSales: string | number;
  totalVat: string | number;
  totalDiscounts: string | number;
  totalExpenses: string | number;
  estimatedCogs: string | number;
  netProfit: string | number;
  closedBy?: { id: string; name: string; role: Role };
  createdAt: string;
}

export interface TenantAnalytics {
  todaySales: number;
  todayOrders: number;
  activeTables: number;
  estimatedProfit: number;
  salesByDay: Array<{
    date: string;
    sales: number;
    expenses: number;
    orders: number;
  }>;
  topSellingItems: Array<{
    menuItemId: string;
    name: string;
    quantitySold: number;
  }>;
  orderTypeBreakdown: Array<{
    type: string;
    count: number;
  }>;
}

export interface AdminOverview {
  totalRestaurants: number;
  activeSubscriptions: number;
  trialRestaurants: number;
  mrr: number;
  totalPlatformCommission: number;
  totalGmv: number;
  monthlyRevenueChart: Array<{
    month: string;
    gmv: number;
    commission: number;
    subscriptions: number;
  }>;
}
