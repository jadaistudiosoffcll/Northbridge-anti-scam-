import { create } from 'zustand';
import { User, Service, Booking, Message, DashboardMetrics, AdminLog, ScamAlert, AnonymousReport } from './types';

interface AppState {
  user: User | null;
  token: string | null;
  services: Service[];
  bookings: Booking[];
  messages: Message[];
  scamAlerts: ScamAlert[];
  urgentAlert: { message: string; is_active: boolean } | null;
  anonymousReports: AnonymousReport[];
  activeView: 'marketplace' | 'bookings' | 'create-service' | 'admin' | 'profile';
  selectedBookingId: string | null;
  configStatus: {
    supabaseConfigured: boolean;
    stripeConfigured: boolean;
    mode: string;
    message: string;
  } | null;
  adminMetrics: DashboardMetrics | null;
  adminLogs: AdminLog[];
  loading: boolean;
  error: string | null;

  // Actions
  setAuth: (user: User | null, token: string | null) => void;
  setActiveView: (view: 'marketplace' | 'bookings' | 'create-service' | 'admin' | 'profile') => void;
  setSelectedBookingId: (id: string | null) => void;
  fetchConfig: () => Promise<void>;
  fetchServices: (search?: string, category?: string) => Promise<void>;
  fetchBookings: () => Promise<void>;
  fetchMessages: (bookingId: string) => Promise<void>;
  sendMessage: (bookingId: string, receiverId: string, content: string) => Promise<void>;
  markMessagesRead: (bookingId: string) => Promise<void>;
  bookService: (serviceId: string) => Promise<boolean>;
  updateBookingStatus: (bookingId: string, status: string, proofOfCompletion?: string) => Promise<void>;
  depositWallet: (amount: number) => Promise<void>;
  subscribeToTier: (subscriptionData: { tier: string; currency: string; paymentMethod: string; cardNumber: string; cardholderName: string }) => Promise<boolean>;
  becomeProvider: () => Promise<boolean>;
  flagService: (serviceId: string) => Promise<void>;

  // Scam Alert Actions
  fetchScamAlerts: () => Promise<void>;
  createScamAlert: (alertData: any) => Promise<boolean>;
  upvoteScamAlert: (alertId: string) => Promise<void>;
  deleteScamAlert: (alertId: string) => Promise<boolean>;
  fetchUrgentAlert: () => Promise<void>;
  updateUrgentAlert: (message: string, is_active: boolean) => Promise<boolean>;
  submitAnonymousReport: (reportData: any) => Promise<boolean>;
  fetchAdminAnonymousReports: () => Promise<void>;
  moderateAnonymousReport: (reportId: string, status: string, promoteToAlert?: boolean, severity?: string) => Promise<void>;
  
  // Admin Actions
  fetchAdminMetrics: () => Promise<void>;
  moderateService: (serviceId: string, status: 'available' | 'unavailable', clearFlags: boolean) => Promise<void>;
  banUser: (userId: string, reason: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  token: localStorage.getItem('nexus_token'),
  services: [],
  bookings: [],
  messages: [],
  scamAlerts: [],
  urgentAlert: null,
  anonymousReports: [],
  activeView: 'marketplace',
  selectedBookingId: null,
  configStatus: null,
  adminMetrics: null,
  adminLogs: [],
  loading: false,
  error: null,

  setAuth: (user, token) => {
    if (token) {
      localStorage.setItem('nexus_token', token);
    } else {
      localStorage.removeItem('nexus_token');
    }
    set({ user, token, error: null });
  },

  setActiveView: (view) => set({ activeView: view }),
  setSelectedBookingId: (id) => set({ selectedBookingId: id }),

  fetchConfig: async () => {
    try {
      const res = await fetch('/api/config-status');
      const data = await res.json();
      set({ configStatus: data });
    } catch (err) {
      console.error('Error fetching config:', err);
    }
  },

  fetchServices: async (search, category) => {
    const token = get().token;
    const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
    let url = '/api/services';
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category && category !== 'All') params.append('category', category);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    try {
      set({ loading: true });
      const res = await fetch(url, { headers });
      const data = await res.json();
      if (res.ok) {
        set({ services: data.services, error: null });
      } else {
        set({ error: data.error });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchBookings: async () => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch('/api/bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ bookings: data.bookings });
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  },

  fetchMessages: async (bookingId) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch(`/api/chat/${bookingId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ messages: data.messages });
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  },

  sendMessage: async (bookingId, receiverId, content) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ bookingId, receiverId, content })
      });
      if (res.ok) {
        // Refresh messages immediately
        await get().fetchMessages(bookingId);
      }
    } catch (err) {
      console.error('Error sending message:', err);
    }
  },

  markMessagesRead: async (bookingId) => {
    const token = get().token;
    if (!token) return;
    try {
      await fetch('/api/chat/read-receipts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ bookingId })
      });
    } catch (err) {
      console.error('Error marking messages read:', err);
    }
  },

  bookService: async (serviceId) => {
    const token = get().token;
    if (!token) return false;
    try {
      set({ loading: true, error: null });
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ serviceId })
      });
      const data = await res.json();
      if (res.ok) {
        // Refresh bookings and user me profile (wallet deducted)
        await get().fetchBookings();
        
        // Refresh user details (wallet balance updated)
        const meRes = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const meData = await meRes.json();
        if (meRes.ok) {
          set({ user: meData.user });
        }
        return true;
      } else {
        set({ error: data.error });
        return false;
      }
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ loading: false });
    }
  },

  updateBookingStatus: async (bookingId, status, proofOfCompletion) => {
    const token = get().token;
    if (!token) return;
    try {
      set({ loading: true, error: null });
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, proofOfCompletion })
      });
      const data = await res.json();
      if (res.ok) {
        await get().fetchBookings();
        
        // Refresh user profile in case of wallet credits/refunds
        const meRes = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const meData = await meRes.json();
        if (meRes.ok) {
          set({ user: meData.user });
        }
      } else {
        set({ error: data.error });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  depositWallet: async (amount) => {
    const token = get().token;
    if (!token) return;
    try {
      set({ loading: true, error: null });
      const res = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });
      const data = await res.json();
      if (res.ok) {
        set((state) => ({
          user: state.user ? { ...state.user, wallet_balance: data.balance } : null,
          error: null
        }));
      } else {
        set({ error: data.error });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  subscribeToTier: async (subscriptionData) => {
    const token = get().token;
    if (!token) return false;
    try {
      set({ loading: true, error: null });
      const res = await fetch('/api/wallet/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(subscriptionData)
      });
      const data = await res.json();
      if (res.ok) {
        set({ user: data.user, error: null });
        return true;
      } else {
        set({ error: data.error });
        return false;
      }
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ loading: false });
    }
  },

  becomeProvider: async () => {
    const token = get().token;
    if (!token) return false;
    try {
      set({ loading: true, error: null });
      const res = await fetch('/api/auth/become-provider', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        set({ user: data.user, error: null });
        return true;
      } else {
        set({ error: data.error });
        return false;
      }
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ loading: false });
    }
  },

  flagService: async (serviceId) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch(`/api/services/${serviceId}/flag`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await get().fetchServices();
      }
    } catch (err) {
      console.error('Error flagging service:', err);
    }
  },

  fetchAdminMetrics: async () => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch('/api/admin/metrics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ adminMetrics: data.metrics, adminLogs: data.logs });
      }
    } catch (err) {
      console.error('Error fetching admin metrics:', err);
    }
  },

  moderateService: async (serviceId, status, clearFlags) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/services/${serviceId}/moderate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ availability_status: status, clearFlags })
      });
      if (res.ok) {
        await get().fetchAdminMetrics();
        await get().fetchServices();
      }
    } catch (err) {
      console.error('Error moderating service:', err);
    }
  },

  banUser: async (userId, reason) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}/ban`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        await get().fetchAdminMetrics();
      }
    } catch (err) {
      console.error('Error banning user:', err);
    }
  },

  fetchScamAlerts: async () => {
    try {
      const res = await fetch('/api/scam-alerts');
      const data = await res.json();
      if (res.ok) {
        set({ scamAlerts: data.scamAlerts || [] });
      }
    } catch (err) {
      console.error('Error fetching scam alerts:', err);
    }
  },

  fetchUrgentAlert: async () => {
    try {
      const res = await fetch('/api/urgent-alert');
      const data = await res.json();
      if (res.ok) {
        set({ urgentAlert: data.urgentAlert || null });
      }
    } catch (err) {
      console.error('Error fetching urgent alert:', err);
    }
  },

  upvoteScamAlert: async (id) => {
    const token = get().token;
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await fetch(`/api/scam-alerts/${id}/upvote`, {
        method: 'POST',
        headers
      });
      if (res.ok) {
        await get().fetchScamAlerts();
      }
    } catch (err) {
      console.error('Error upvoting scam alert:', err);
    }
  },

  createScamAlert: async (alertData) => {
    const token = get().token;
    if (!token) return false;
    try {
      const res = await fetch('/api/scam-alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(alertData)
      });
      if (res.ok) {
        await get().fetchScamAlerts();
        await get().fetchUrgentAlert();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error creating scam alert:', err);
      return false;
    }
  },

  deleteScamAlert: async (id) => {
    const token = get().token;
    if (!token) return false;
    try {
      const res = await fetch(`/api/scam-alerts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await get().fetchScamAlerts();
        await get().fetchUrgentAlert();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error deleting scam alert:', err);
      return false;
    }
  },

  updateUrgentAlert: async (message, is_active) => {
    const token = get().token;
    if (!token) return false;
    try {
      const res = await fetch('/api/admin/urgent-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message, is_active })
      });
      if (res.ok) {
        await get().fetchUrgentAlert();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error updating urgent alert:', err);
      return false;
    }
  },

  fetchAdminAnonymousReports: async () => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch('/api/admin/anonymous-reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ anonymousReports: data.anonymousReports || [] });
      }
    } catch (err) {
      console.error('Error fetching admin anonymous reports:', err);
    }
  },

  moderateAnonymousReport: async (id, status, promoteToAlert, severity) => {
    const token = get().token;
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/anonymous-reports/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, promoteToAlert, severity })
      });
      if (res.ok) {
        await get().fetchAdminAnonymousReports();
        await get().fetchScamAlerts();
        await get().fetchAdminMetrics();
      }
    } catch (err) {
      console.error('Error moderating anonymous report:', err);
    }
  },

  submitAnonymousReport: async (reportData) => {
    try {
      const res = await fetch('/api/anonymous-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      });
      return res.ok;
    } catch (err) {
      console.error('Error submitting anonymous report:', err);
      return false;
    }
  }
}));
