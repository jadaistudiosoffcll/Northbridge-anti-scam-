export type UserRole = 'guest' | 'user' | 'provider' | 'admin' | 'super_admin';

export const ROLE_LEVELS: Record<UserRole, number> = {
  guest: 1,
  user: 2,
  provider: 3,
  admin: 4,
  super_admin: 5,
};

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: UserRole;
  role_level: number;
  wallet_balance: number;
  stripe_connect_id: string | null;
  created_at: string;
  is_premium?: boolean;
  subscription_tier?: string;
  subscription_expires_at?: string;
  subscription_currency?: string;
  subscription_price?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  provider_id: string;
  provider_name: string;
  provider_avatar: string;
  category: string;
  image_url: string;
  flags_count: number;
  availability_status: 'available' | 'unavailable';
  created_at: string;
}

export interface Booking {
  id: string;
  service_id: string;
  service_title: string;
  buyer_id: string;
  buyer_name: string;
  provider_id: string;
  provider_name: string;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed';
  price: number;
  proof_of_completion: string | null;
  released_at: string | null;
  created_at: string;
}

export interface Rating {
  id: string;
  booking_id: string;
  service_id: string;
  rating: number; // 1-5
  comment: string;
  reviewer_name: string;
  created_at: string;
}

export interface Message {
  id: string;
  booking_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  booking_id: string;
  amount: number;
  platform_fee: number; // 10%
  provider_payout: number; // 90%
  status: 'escrowed' | 'released' | 'refunded';
  stripe_payment_intent: string;
  created_at: string;
}

export interface AdminLog {
  id: string;
  admin_id: string;
  admin_name: string;
  action: string;
  target_id: string;
  details: string;
  created_at: string;
}

export interface DashboardMetrics {
  totalRevenue: number;
  platformFees: number;
  payoutsPending: number;
  totalUsers: number;
  totalServices: number;
  totalBookings: number;
  activeEscrow: number;
  monthlyRevenue: { month: string; revenue: number; fees: number }[];
  categoryDistribution: { category: string; value: number }[];
}

export interface ScamAlert {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  reports_count: number;
  upvotes: number;
  is_urgent_banner: boolean;
  status: 'active' | 'resolved';
  created_at: string;
  updated_at: string;
}

export interface AnonymousReport {
  id: string;
  scam_title: string;
  category: string;
  description: string;
  date_encountered: string;
  scammer_details: string;
  status: 'pending_review' | 'investigating' | 'verified_threat' | 'dismissed';
  created_at: string;
}

