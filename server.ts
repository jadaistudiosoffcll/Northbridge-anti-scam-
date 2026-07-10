import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import crypto from 'crypto';
import {
  readDb,
  writeDb,
  getUser,
  getUserByEmail,
  verifyPassword,
  createUser,
  updateUserWallet,
  getServices,
  createService,
  getBookings,
  updateBooking,
  getMessages,
  addMessage,
  getTransactions,
  addTransaction,
  addAdminLog,
  getScamAlerts,
  saveScamAlert,
  deleteScamAlert,
  incrementScamAlertUpvotes,
  incrementScamAlertReports,
  getAnonymousReports,
  createAnonymousReport
} from './src/server/db.js';
import { User, Service, Booking, Rating, Message, Transaction, AdminLog, DashboardMetrics } from './src/types.js';

// Setup environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

// Helper function to hash passwords in server
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Global variable indicating if we have active cloud API credentials or if we are sandboxed
const SUPABASE_CONFIGURED = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
const STRIPE_CONFIGURED = !!process.env.STRIPE_SECRET_KEY;

// Authentication Middleware
// We use simple token-based authentication (Bearer <userId> or custom Bearer token)
app.use((req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const userId = authHeader.substring(7);
    const user = getUser(userId);
    if (user) {
      (req as any).user = user;
    }
  }
  next();
});

// Require Auth Helpers
const requireAuth = (roleLevelRequired = 2) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user as User;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role_level < roleLevelRequired) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

interface MockEmail {
  id: string;
  bookingId: string;
  to: string;
  toName: string;
  subject: string;
  body: string;
  timestamp: string;
}

const mockEmails: MockEmail[] = [
  {
    id: 'eml-init-1',
    bookingId: 'bkg-1',
    to: 'elena@forensics.org',
    toName: 'Elena Rostova',
    subject: '[Booking bkg-1] New Incident Investigation Request Assigned',
    body: 'Hello Elena,\n\nBuyer Sarah Chen has requested your specialized investigation service "Digital Forensics Specialist - Scam Asset Tracing" and deposited 850 credits into the Northbridge secure escrow.\n\nPlease log in and accept this contract to start tracing the scam transaction assets.\n\nBest regards,\nNorthbridge Intelligence Dispatch System',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'eml-init-2',
    bookingId: 'bkg-1',
    to: 'client@northbridge.io',
    toName: 'Sarah Chen',
    subject: '[Booking bkg-1] Escrow Contract Activated Successfully',
    body: 'Hello Sarah Chen,\n\nThis is to confirm that Elena Rostova has uploaded proof of completion artifacts for your service request and requested escrow release.\n\nProof submitted:\n"Asset trace evidence bundle compiled. Frozen on secure ledger hash..."\n\nPlease review and release the funds if correct.\n\nBest regards,\nNorthbridge Intelligence Secure Settlement',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

function sendMockEmail(bookingId: string, toEmail: string, toName: string, subject: string, body: string) {
  const email: MockEmail = {
    id: `eml-${crypto.randomUUID().substring(0, 8)}`,
    bookingId,
    to: toEmail,
    toName,
    subject,
    body,
    timestamp: new Date().toISOString()
  };
  mockEmails.push(email);
  console.log(`\n========================================`);
  console.log(`✉️ MOCK EMAIL NOTIFICATION SENT`);
  console.log(`TO: ${toName} <${toEmail}>`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`BODY:\n${body}`);
  console.log(`========================================\n`);
}

// API: Config Status (so frontend knows if running in sandboxed mode)
app.get('/api/config-status', (req, res) => {
  res.json({
    supabaseConfigured: SUPABASE_CONFIGURED,
    stripeConfigured: STRIPE_CONFIGURED,
    mode: 'sandbox',
    message: 'Northbridge Intelligence is running in Secure Local Sandbox mode with auto-seeded scam-prevention and incident-reporting service experts.'
  });
});

// API: Get mock emails for a specific booking
app.get('/api/bookings/:id/emails', requireAuth(2), (req, res) => {
  const { id } = req.params;
  const filtered = mockEmails.filter(em => em.bookingId === id);
  res.json({ emails: filtered });
});

// API: Get all mock emails for the current user
app.get('/api/my-emails', requireAuth(2), (req, res) => {
  const user = (req as any).user as User;
  const filtered = mockEmails.filter(em => em.to.toLowerCase() === user.email.toLowerCase());
  res.json({ emails: filtered });
});

// AUTH ENDPOINTS
app.post('/api/auth/register', (req, res) => {
  const { email, name, password, role } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const existing = getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const roleLevel = role === 'provider' ? 3 : 2; // provider (3) or standard user (2)
  
  const avatars = [
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
  ];
  const avatarIdx = Math.abs(name.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)) % avatars.length;
  const beautifulAvatar = avatars[avatarIdx];

  const newUser: User = {
    id: `user-${crypto.randomUUID().substring(0, 8)}`,
    email,
    name,
    avatar: beautifulAvatar,
    role: role === 'provider' ? 'provider' : 'user',
    role_level: roleLevel,
    wallet_balance: 1500, // Pre-fund with 1500 credits to allow testing marketplace features instantly!
    stripe_connect_id: role === 'provider' ? `acct_${crypto.randomUUID().substring(0, 10)}` : null,
    created_at: new Date().toISOString()
  };

  try {
    createUser(newUser, password);
    res.json({ user: newUser, token: newUser.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  const user = getUserByEmail(email);
  if (!user) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  const pwHash = hashPassword(password);
  if (!verifyPassword(user.id, pwHash)) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  res.json({ user, token: user.id });
});

app.get('/api/auth/me', (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ user });
});

app.post('/api/auth/become-provider', requireAuth(2), (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const db = readDb();
  const dbUser = db.users.find((u: any) => u.id === user.id);
  if (dbUser) {
    dbUser.role = 'provider';
    dbUser.role_level = 3;
    if (!dbUser.stripe_connect_id) {
      dbUser.stripe_connect_id = `acct_${crypto.randomUUID().substring(0, 10)}`;
    }
    writeDb(db);
    
    // Update local request user object as well
    user.role = 'provider';
    user.role_level = 3;
    user.stripe_connect_id = dbUser.stripe_connect_id;
    
    res.json({ success: true, user: dbUser });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// SERVICE ENDPOINTS
app.get('/api/services', (req, res) => {
  const { search, category, providerId } = req.query;
  let services = getServices();

  // Filter out unavailable unless user is Admin or requested specifically
  const user = (req as any).user;
  const isAdmin = user && user.role_level >= 4;

  if (!isAdmin) {
    services = services.filter((s: Service) => s.availability_status === 'available');
  }

  if (category && category !== 'All') {
    services = services.filter((s: Service) => s.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (providerId) {
    services = services.filter((s: Service) => s.provider_id === providerId);
  }

  if (search) {
    const q = (search as string).toLowerCase();
    // AI search-ready simple scoring algorithm
    services = services.map((s: Service) => {
      let score = 0;
      if (s.title.toLowerCase().includes(q)) score += 10;
      if (s.description.toLowerCase().includes(q)) score += 3;
      if (s.category.toLowerCase().includes(q)) score += 5;
      return { ...s, _score: score };
    })
    .filter((s: any) => s._score > 0)
    .sort((a: any, b: any) => b._score - a._score);
  }

  res.json({ services });
});

app.post('/api/services', requireAuth(3), (req, res) => {
  const { title, description, price, category, image_url } = req.body;
  const user = (req as any).user as User;

  if (!title || !description || !price || !category) {
    return res.status(400).json({ error: 'Missing service fields' });
  }

  const newService: Service = {
    id: `srv-${crypto.randomUUID().substring(0, 8)}`,
    title,
    description,
    price: Number(price),
    provider_id: user.id,
    provider_name: user.name,
    provider_avatar: user.avatar,
    category,
    image_url: image_url || 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80',
    flags_count: 0,
    availability_status: 'available',
    created_at: new Date().toISOString()
  };

  try {
    createService(newService);
    res.json({ service: newService });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Flag service endpoint
app.post('/api/services/:id/flag', requireAuth(2), (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const serviceIndex = db.services.findIndex((s: any) => s.id === id);

  if (serviceIndex === -1) {
    return res.status(404).json({ error: 'Service not found' });
  }

  const service = db.services[serviceIndex];
  service.flags_count = (service.flags_count || 0) + 1;

  const user = (req as any).user as User;

  // Rule: If flags > 3, disable service automatically
  if (service.flags_count > 3) {
    service.availability_status = 'unavailable';

    // Add Admin Action Log
    const newLog: AdminLog = {
      id: `log-${crypto.randomUUID().substring(0, 8)}`,
      admin_id: 'system',
      admin_name: 'Nexus Auto Moderator',
      action: 'flag_ban_service',
      target_id: service.id,
      details: `Service "${service.title}" automatically disabled due to exceeding flag threshold (Flags: ${service.flags_count}). Flagged by ${user.name}.`,
      created_at: new Date().toISOString()
    };
    db.adminLogs.push(newLog);
  }

  writeDb(db);
  res.json({ message: 'Service flagged successfully', flags_count: service.flags_count, availability_status: service.availability_status });
});

// BOOKING ENDPOINTS
app.get('/api/bookings', requireAuth(2), (req, res) => {
  const user = (req as any).user as User;
  const bookings = getBookings();

  // If level 4+ (Admin), return all bookings
  if (user.role_level >= 4) {
    return res.json({ bookings });
  }

  // Filter bookings involving this user as buyer or provider
  const filtered = bookings.filter((b: Booking) => b.buyer_id === user.id || b.provider_id === user.id);
  res.json({ bookings: filtered });
});

app.post('/api/bookings', requireAuth(2), (req, res) => {
  const { serviceId } = req.body;
  const buyer = (req as any).user as User;

  const services = getServices();
  const service = services.find((s: Service) => s.id === serviceId);

  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }

  if (service.provider_id === buyer.id) {
    return res.status(400).json({ error: 'You cannot book your own service' });
  }

  // Escrow balance validation
  if (buyer.wallet_balance < service.price) {
    return res.status(400).json({ error: 'Insufficient wallet balance for escrow setup. Please pre-fund your account.' });
  }

  // Deduct from buyer's wallet immediately and hold in Escrow (simulated Stripe Payment Intent flow)
  const db = readDb();
  const buyerInDb = db.users.find((u: any) => u.id === buyer.id);
  buyerInDb.wallet_balance -= service.price;

  const bookingId = `bkg-${crypto.randomUUID().substring(0, 8)}`;
  const newBooking: Booking = {
    id: bookingId,
    service_id: service.id,
    service_title: service.title,
    buyer_id: buyer.id,
    buyer_name: buyer.name,
    provider_id: service.provider_id,
    provider_name: service.provider_name,
    status: 'requested',
    price: service.price,
    proof_of_completion: null,
    released_at: null,
    created_at: new Date().toISOString()
  };

  // Create Escrow Transaction using Non-Negotiable Formula
  // Final_Price = Service_Price
  // Platform_Fee = Final_Price * 0.10
  // Provider_Payout = Final_Price - Platform_Fee
  const platformFee = service.price * 0.10;
  const providerPayout = service.price - platformFee;

  const newTx: Transaction = {
    id: `tx-${crypto.randomUUID().substring(0, 8)}`,
    booking_id: bookingId,
    amount: service.price,
    platform_fee: platformFee,
    provider_payout: providerPayout,
    status: 'escrowed',
    stripe_payment_intent: `pi_${crypto.randomUUID().substring(0, 15)}`,
    created_at: new Date().toISOString()
  };

  db.bookings.push(newBooking);
  db.transactions.push(newTx);

  // Send an auto welcome chat message
  const autoMsg: Message = {
    id: `msg-${crypto.randomUUID().substring(0, 8)}`,
    booking_id: bookingId,
    sender_id: 'system',
    receiver_id: service.provider_id,
    content: `🔔 SYSTEM: Service booked! ${buyer.name} has allocated ${service.price} credits into the secure smart-escrow. Please accept the contract to begin working.`,
    is_read: false,
    created_at: new Date().toISOString()
  };
  db.messages.push(autoMsg);

  // Get provider details for email dispatch
  const provider = db.users.find((u: any) => u.id === service.provider_id);
  if (provider) {
    // 1. Send simulated email to the Provider
    sendMockEmail(
      bookingId,
      provider.email,
      provider.name,
      `[Booking ${bookingId}] Action Required: New Incident Case Allocated`,
      `Hello ${provider.name},\n\nYou have been assigned a new case! Buyer ${buyer.name} has initiated an escrow contract for "${service.title}" and locked ${service.price} credits into the platform's secure escrow.\n\nPlease review the details, log in, and click "Accept Order" to begin working.\n\nBest regards,\nNorthbridge Intelligence Notification Dispatch`
    );

    // 2. Send simulated email to the Buyer (Client)
    sendMockEmail(
      bookingId,
      buyer.email,
      buyer.name,
      `[Booking ${bookingId}] Escrow Initialized Successfully`,
      `Hello ${buyer.name},\n\nYour escrow contract for "${service.title}" with specialist ${provider.name} has been initiated successfully.\n\nWe have safely locked ${service.price} credits in escrow. The specialist has been notified and must accept the contract before work begins.\n\nBest regards,\nNorthbridge Intelligence Secure Settlement System`
    );
  }

  writeDb(db);
  res.json({ booking: newBooking, transaction: newTx });
});

// Update booking status workflow (State Machine)
app.post('/api/bookings/:id/status', requireAuth(2), (req, res) => {
  const { id } = req.params;
  const { status, proofOfCompletion } = req.body;
  const user = (req as any).user as User;

  const db = readDb();
  const bookingIndex = db.bookings.findIndex((b: any) => b.id === id);

  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const booking = db.bookings[bookingIndex];
  const tx = db.transactions.find((t: any) => t.booking_id === booking.id);

  // Status State Machine: requested -> accepted -> in_progress -> completed
  const currentStatus = booking.status;

  if (status === 'accepted') {
    if (currentStatus !== 'requested') {
      return res.status(400).json({ error: 'Booking can only be accepted if in requested state' });
    }
    if (user.id !== booking.provider_id) {
      return res.status(403).json({ error: 'Only the provider can accept this booking' });
    }
    booking.status = 'accepted';

    // Auto update status to 'in_progress' for simplicity of escrow timeline
    booking.status = 'in_progress';

    // Auto message
    db.messages.push({
      id: `msg-${crypto.randomUUID().substring(0, 8)}`,
      booking_id: booking.id,
      sender_id: booking.provider_id,
      receiver_id: booking.buyer_id,
      content: `I have accepted your order! The smart-escrow is secure. I am starting work on your project immediately.`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    // Send email notification to Buyer
    const buyer = db.users.find((u: any) => u.id === booking.buyer_id);
    if (buyer) {
      sendMockEmail(
        booking.id,
        buyer.email,
        buyer.name,
        `[Booking ${booking.id}] Case Accepted & Investigation In Progress`,
        `Hello ${buyer.name},\n\nGood news! Security specialist ${booking.provider_name} has accepted your contract for "${booking.service_title}" and has officially started working.\n\nYour credits (${booking.price} CRD) remain securely held in our platform escrow. You can chat with your specialist in the workroom.\n\nBest regards,\nNorthbridge Intelligence Case Manager`
      );
    }
  } else if (status === 'completed') {
    // Escrow submission: Provider uploads "Proof of Completion"
    if (user.id !== booking.provider_id) {
      return res.status(403).json({ error: 'Only the provider can complete and upload proof' });
    }
    if (!proofOfCompletion) {
      return res.status(400).json({ error: 'Proof of completion detail is required to register contract settlement' });
    }

    booking.status = 'completed';
    booking.proof_of_completion = proofOfCompletion;

    // Auto message
    db.messages.push({
      id: `msg-${crypto.randomUUID().substring(0, 8)}`,
      booking_id: booking.id,
      sender_id: booking.provider_id,
      receiver_id: booking.buyer_id,
      content: `📦 WORK COMPLETED: Proof of completion has been submitted:\n\n"${proofOfCompletion}"\n\nPlease verify the work and release the escrow funds.`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    // Send email notification to Buyer
    const buyer = db.users.find((u: any) => u.id === booking.buyer_id);
    if (buyer) {
      sendMockEmail(
        booking.id,
        buyer.email,
        buyer.name,
        `[Booking ${booking.id}] Investigation Completed - Proof of Work Submitted`,
        `Hello ${buyer.name},\n\nYour security specialist ${booking.provider_name} has submitted the final proof of completion for "${booking.service_title}".\n\nProof Artifact Summary:\n"${proofOfCompletion}"\n\nPlease log in, navigate to the Active Settlement Workroom, review the proof, and release the funds to settle this contract.\n\nBest regards,\nNorthbridge Intelligence Settlement Officer`
      );
    }
  } else if (status === 'released') {
    // Release Escrow funds: Buyer or Admin releases funds
    const canRelease = user.id === booking.buyer_id || user.role_level >= 4;
    if (!canRelease) {
      return res.status(403).json({ error: 'Only the buyer or an admin can release escrow funds' });
    }

    if (booking.status !== 'completed' && user.role_level < 4) {
      return res.status(400).json({ error: 'Buyer can only release funds after proof of completion is submitted' });
    }

    booking.released_at = new Date().toISOString();

    // Settle Transaction
    if (tx && tx.status === 'escrowed') {
      tx.status = 'released';

      // Pay the provider (90% of final price)
      const provider = db.users.find((u: any) => u.id === booking.provider_id);
      if (provider) {
        provider.wallet_balance += tx.provider_payout;
      }

      // Add administrative wallet logging (Admin fees are collected in the platform treasury admin account)
      const platformTreasury = db.users.find((u: any) => u.role === 'super_admin');
      if (platformTreasury) {
        platformTreasury.wallet_balance += tx.platform_fee;
      }
    }

    // Auto message
    db.messages.push({
      id: `msg-${crypto.randomUUID().substring(0, 8)}`,
      booking_id: booking.id,
      sender_id: 'system',
      receiver_id: booking.provider_id,
      content: `🎉 ESCROW SETTLED: sarah Chen has approved your proof. Payout of ${tx ? tx.provider_payout : booking.price * 0.9} credits has been deposited to your balance.`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    // Send email notification to Provider
    const provider = db.users.find((u: any) => u.id === booking.provider_id);
    if (provider) {
      sendMockEmail(
        booking.id,
        provider.email,
        provider.name,
        `[Booking ${booking.id}] Escrow Funds Released Successfully`,
        `Hello ${provider.name},\n\nCongratulations! Sarah Chen has reviewed and approved your proof of completion for "${booking.service_title}".\n\nWe have successfully released the escrow funds. A payout of ${tx ? tx.provider_payout : booking.price * 0.9} credits has been deposited directly into your wallet balance.\n\nThank you for resolving this scam incident!\n\nBest regards,\nNorthbridge Intelligence Escrow Treasury`
      );
    }
  } else if (status === 'refunded') {
    // Only provider (rejections) or Admin can initiate refund
    const canRefund = user.id === booking.provider_id || user.role_level >= 4;
    if (!canRefund) {
      return res.status(403).json({ error: 'Only provider or admin can initiate refunds' });
    }

    booking.status = 'completed'; // Lock booking
    booking.released_at = new Date().toISOString();

    if (tx && tx.status === 'escrowed') {
      tx.status = 'refunded';

      // Refund the buyer full amount
      const buyer = db.users.find((u: any) => u.id === booking.buyer_id);
      if (buyer) {
        buyer.wallet_balance += tx.amount;
      }
    }

    // Auto message
    db.messages.push({
      id: `msg-${crypto.randomUUID().substring(0, 8)}`,
      booking_id: booking.id,
      sender_id: 'system',
      receiver_id: booking.buyer_id,
      content: `💸 REFUND CONTRACT: Escrow contract refunded. Your full stake of ${booking.price} credits has been credited to your balance.`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    // Send email notifications
    const buyer = db.users.find((u: any) => u.id === booking.buyer_id);
    const provider = db.users.find((u: any) => u.id === booking.provider_id);
    if (buyer) {
      sendMockEmail(
        booking.id,
        buyer.email,
        buyer.name,
        `[Booking ${booking.id}] Escrow Cancelled & Refunded`,
        `Hello ${buyer.name},\n\nYour escrow contract for "${booking.service_title}" has been cancelled and a full refund of ${booking.price} credits has been credited back to your wallet balance.\n\nIf you have any questions or require administrative mediation, please contact our support desk.\n\nBest regards,\nNorthbridge Intelligence Dispute Mediation`
      );
    }
    if (provider) {
      sendMockEmail(
        booking.id,
        provider.email,
        provider.name,
        `[Booking ${booking.id}] Escrow Cancelled & Closed`,
        `Hello ${provider.name},\n\nThe escrow contract for "${booking.service_title}" has been cancelled and closed. No funds have been released.\n\nBest regards,\nNorthbridge Intelligence Dispute Mediation`
      );
    }
  } else {
    return res.status(400).json({ error: 'Unsupported booking transition state' });
  }

  writeDb(db);
  res.json({ booking, transaction: tx });
});

// CHAT ENDPOINTS
app.get('/api/chat/:bookingId', requireAuth(2), (req, res) => {
  const { bookingId } = req.params;
  const user = (req as any).user as User;

  // Verify user is part of booking
  const bookings = getBookings();
  const booking = bookings.find((b: Booking) => b.id === bookingId);

  if (!booking) {
    return res.status(404).json({ error: 'Booking contract not found' });
  }

  if (booking.buyer_id !== user.id && booking.provider_id !== user.id && user.role_level < 4) {
    return res.status(403).json({ error: 'You are not a party in this transaction contract' });
  }

  const messages = getMessages().filter((m: Message) => m.booking_id === bookingId);
  res.json({ messages });
});

app.post('/api/chat', requireAuth(2), (req, res) => {
  const { bookingId, receiverId, content } = req.body;
  const user = (req as any).user as User;

  if (!bookingId || !receiverId || !content) {
    return res.status(400).json({ error: 'Missing chat message content specifications' });
  }

  const newMessage: Message = {
    id: `msg-${crypto.randomUUID().substring(0, 8)}`,
    booking_id: bookingId,
    sender_id: user.id,
    receiver_id: receiverId,
    content,
    is_read: false,
    created_at: new Date().toISOString()
  };

  try {
    addMessage(newMessage);
    res.json({ message: newMessage });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat/read-receipts', requireAuth(2), (req, res) => {
  const { bookingId } = req.body;
  const user = (req as any).user as User;

  const db = readDb();
  let updated = 0;
  db.messages.forEach((m: any) => {
    if (m.booking_id === bookingId && m.receiver_id === user.id && !m.is_read) {
      m.is_read = true;
      updated++;
    }
  });

  if (updated > 0) {
    writeDb(db);
  }

  res.json({ success: true, count: updated });
});

// ADMIN PORTAL ENDPOINTS (LEVEL 4+)
app.get('/api/admin/metrics', requireAuth(4), (req, res) => {
  const db = readDb();
  const transactions: Transaction[] = db.transactions;
  const users: User[] = db.users;
  const services: Service[] = db.services;
  const bookings: Booking[] = db.bookings;

  // Aggregate metrics
  let totalRevenue = 0;
  let platformFees = 0;
  let payoutsPending = 0;
  let activeEscrow = 0;

  transactions.forEach((tx: Transaction) => {
    totalRevenue += tx.amount;
    if (tx.status === 'released') {
      platformFees += tx.platform_fee;
    } else if (tx.status === 'escrowed') {
      activeEscrow += tx.amount;
      payoutsPending += tx.provider_payout;
    }
  });

  // Category Distribution calculation
  const categoryCounts: Record<string, number> = {};
  services.forEach((s: Service) => {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  });
  const categoryDistribution = Object.keys(categoryCounts).map(cat => ({
    category: cat,
    value: categoryCounts[cat]
  }));

  // Sparkline Monthly Revenue Simulation
  const monthlyRevenue = [
    { month: 'Feb', revenue: 2400, fees: 240 },
    { month: 'Mar', revenue: 3800, fees: 380 },
    { month: 'Apr', revenue: 4200, fees: 420 },
    { month: 'May', revenue: 5100, fees: 510 },
    { month: 'Jun', revenue: 6400, fees: 640 },
    { month: 'Jul', revenue: totalRevenue, fees: platformFees }
  ];

  const metrics: DashboardMetrics = {
    totalRevenue,
    platformFees,
    payoutsPending,
    totalUsers: users.length,
    totalServices: services.length,
    totalBookings: bookings.length,
    activeEscrow,
    monthlyRevenue,
    categoryDistribution
  };

  res.json({ metrics, logs: db.adminLogs });
});

// Moderation & Controls for Admin Portal
app.post('/api/admin/services/:id/moderate', requireAuth(4), (req, res) => {
  const { id } = req.params;
  const { availability_status, clearFlags } = req.body;
  const admin = (req as any).user as User;

  const db = readDb();
  const serviceIndex = db.services.findIndex((s: any) => s.id === id);

  if (serviceIndex === -1) {
    return res.status(404).json({ error: 'Service profile not found' });
  }

  const service = db.services[serviceIndex];

  if (availability_status) {
    service.availability_status = availability_status;
  }
  if (clearFlags) {
    service.flags_count = 0;
  }

  const newLog: AdminLog = {
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: admin.id,
    admin_name: admin.name,
    action: 'moderate_service',
    target_id: service.id,
    details: `Admin customized service "${service.title}" state to ${service.availability_status}. Reset flag count = ${!!clearFlags}.`,
    created_at: new Date().toISOString()
  };

  db.adminLogs.push(newLog);
  writeDb(db);

  res.json({ message: 'Service moderated successfully', service, log: newLog });
});

app.post('/api/admin/users/:id/ban', requireAuth(4), (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const admin = (req as any).user as User;

  if (id === admin.id) {
    return res.status(400).json({ error: 'You cannot ban yourself' });
  }

  const db = readDb();
  const userIndex = db.users.findIndex((u: any) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User account not found' });
  }

  const userToBan = db.users[userIndex];
  userToBan.role = 'guest'; // Restrict banned users back to Guest role (level 1)
  userToBan.role_level = 1;

  const newLog: AdminLog = {
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: admin.id,
    admin_name: admin.name,
    action: 'ban_user',
    target_id: userToBan.id,
    details: `Banned user account ${userToBan.email} (${userToBan.name}). Level restricted to 1 (Guest). Reason: ${reason || 'Violation of service guidelines'}.`,
    created_at: new Date().toISOString()
  };

  db.adminLogs.push(newLog);
  writeDb(db);

  res.json({ message: 'User banned successfully and restricted to guest access', user: userToBan, log: newLog });
});

// Deposit Funds to Buyer Sandbox Wallet (for manual verification ease)
app.post('/api/wallet/deposit', requireAuth(2), (req, res) => {
  const { amount } = req.body;
  const user = (req as any).user as User;

  if (!amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Valid deposit amount required' });
  }

  const db = readDb();
  const userInDb = db.users.find((u: any) => u.id === user.id);
  userInDb.wallet_balance = (userInDb.wallet_balance || 0) + Number(amount);

  writeDb(db);
  res.json({ success: true, balance: userInDb.wallet_balance });
});

// Subscribe to Premium Tier (Worldwide payments simulation)
app.post('/api/wallet/subscribe', requireAuth(2), (req, res) => {
  const { tier, currency, paymentMethod, cardNumber, cardholderName } = req.body;
  const user = (req as any).user as User;

  if (!tier) {
    return res.status(400).json({ error: 'Subscription tier is required' });
  }

  let creditAward = 0;
  let priceStr = '';

  if (tier === 'shield_starter') {
    creditAward = 1500;
    priceStr = '29.00';
  } else if (tier === 'safeguard_pro') {
    creditAward = 4500;
    priceStr = '79.00';
  } else if (tier === 'absolute_defense_enterprise') {
    creditAward = 12000;
    priceStr = '199.00';
  } else {
    return res.status(400).json({ error: 'Unsupported subscription tier' });
  }

  const db = readDb();
  const userInDb = db.users.find((u: any) => u.id === user.id);
  if (!userInDb) {
    return res.status(404).json({ error: 'User not found' });
  }

  userInDb.wallet_balance = (userInDb.wallet_balance || 0) + creditAward;
  userInDb.is_premium = true;
  userInDb.subscription_tier = tier;
  userInDb.subscription_currency = currency || 'USD';
  userInDb.subscription_price = priceStr;
  userInDb.subscription_expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  // Log transaction
  const txId = `tx-${crypto.randomUUID().substring(0, 8)}`;
  db.transactions.push({
    id: txId,
    booking_id: 'subscription_direct',
    amount: creditAward,
    platform_fee: 0,
    provider_payout: 0,
    status: 'released',
    stripe_payment_intent: `sub_pi_${crypto.randomUUID().substring(0, 15)}`,
    created_at: new Date().toISOString()
  });

  // Create an admin log
  db.adminLogs.push({
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: 'system',
    admin_name: 'Stripe Settlement Gateway',
    action: 'user_subscription',
    target_id: user.id,
    details: `User ${user.email} (${user.name}) subscribed to tier "${tier}" for ${currency || 'USD'} ${priceStr}. Credited ${creditAward} credits.`,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  res.json({ success: true, balance: userInDb.wallet_balance, user: userInDb });
});

// SCAM ALERTS ENDPOINTS
app.get('/api/scam-alerts', (req, res) => {
  const db = readDb();
  res.json({ scamAlerts: db.scamAlerts || [] });
});

app.post('/api/scam-alerts', requireAuth(4), (req, res) => {
  const { title, description, severity, category, is_urgent_banner } = req.body;
  const admin = (req as any).user as User;

  if (!title || !description || !severity || !category) {
    return res.status(400).json({ error: 'Missing required fields for Scam Alert' });
  }

  const db = readDb();
  if (!db.scamAlerts) db.scamAlerts = [];

  // If is_urgent_banner is true, toggle all other is_urgent_banner to false
  if (is_urgent_banner) {
    db.scamAlerts.forEach((a: any) => {
      a.is_urgent_banner = false;
    });
  }

  const newAlert = {
    id: `alert-${crypto.randomUUID().substring(0, 8)}`,
    title,
    description,
    severity,
    category,
    reports_count: 1,
    upvotes: 0,
    is_urgent_banner: !!is_urgent_banner,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  db.scamAlerts.push(newAlert);

  // If promoted/set as urgent banner, let's also update the global system urgent alert text
  if (is_urgent_banner) {
    db.systemUrgentAlert = {
      message: `⚠️ CRITICAL THREAT WARNING [${category.toUpperCase()}]: ${title} - ${description.substring(0, 120)}...`,
      is_active: true,
      updated_at: new Date().toISOString()
    };
  }

  db.adminLogs.push({
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: admin.id,
    admin_name: admin.name,
    action: 'create_scam_alert',
    target_id: newAlert.id,
    details: `Admin published new ${severity} Scam Alert: "${title}" under category "${category}".`,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  res.json({ success: true, alert: newAlert });
});

app.post('/api/scam-alerts/:id/upvote', requireAuth(2), (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const alert = db.scamAlerts?.find((a: any) => a.id === id);
  if (!alert) {
    return res.status(404).json({ error: 'Scam alert not found' });
  }
  alert.upvotes = (alert.upvotes || 0) + 1;
  writeDb(db);
  res.json({ success: true, upvotes: alert.upvotes });
});

app.delete('/api/scam-alerts/:id', requireAuth(4), (req, res) => {
  const { id } = req.params;
  const admin = (req as any).user as User;
  const db = readDb();
  const index = db.scamAlerts?.findIndex((a: any) => a.id === id);
  if (index === undefined || index === -1) {
    return res.status(404).json({ error: 'Scam alert not found' });
  }

  const deleted = db.scamAlerts.splice(index, 1)[0];

  db.adminLogs.push({
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: admin.id,
    admin_name: admin.name,
    action: 'delete_scam_alert',
    target_id: id,
    details: `Admin deleted Scam Alert: "${deleted.title}"`,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  res.json({ success: true });
});

app.post('/api/admin/urgent-alert', requireAuth(4), (req, res) => {
  const { message, is_active } = req.body;
  const admin = (req as any).user as User;
  const db = readDb();

  db.systemUrgentAlert = {
    message: message || '',
    is_active: !!is_active,
    updated_at: new Date().toISOString()
  };

  db.adminLogs.push({
    id: `log-${crypto.randomUUID().substring(0, 8)}`,
    admin_id: admin.id,
    admin_name: admin.name,
    action: 'update_urgent_banner',
    target_id: 'system',
    details: `Admin updated global URGENT alert banner. Active: ${!!is_active}. Text: "${message}"`,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  res.json({ success: true, urgentAlert: db.systemUrgentAlert });
});

app.get('/api/urgent-alert', (req, res) => {
  const db = readDb();
  if (!db.systemUrgentAlert) {
    db.systemUrgentAlert = {
      message: "⚠️ CRITICAL THREAT WARNING: Active AI-generated executive voice cloning campaigns targeting corporate wire transfers are currently trending. Verification is required.",
      is_active: true,
      updated_at: new Date().toISOString()
    };
    writeDb(db);
  }
  res.json({ urgentAlert: db.systemUrgentAlert });
});

// ANONYMOUS REPORTS ENDPOINTS
app.post('/api/anonymous-reports', (req, res) => {
  const { scam_title, category, description, date_encountered, scammer_details } = req.body;

  if (!scam_title || !category || !description) {
    return res.status(400).json({ error: 'Please fill in all required fields' });
  }

  const db = readDb();
  if (!db.anonymousReports) db.anonymousReports = [];

  const newReport = {
    id: `anon-rep-${crypto.randomUUID().substring(0, 8)}`,
    scam_title,
    category,
    description,
    date_encountered: date_encountered || new Date().toISOString().split('T')[0],
    scammer_details: scammer_details || 'None provided',
    status: 'pending_review',
    created_at: new Date().toISOString()
  };

  db.anonymousReports.push(newReport);
  writeDb(db);

  res.json({ success: true, report: newReport });
});

app.get('/api/admin/anonymous-reports', requireAuth(4), (req, res) => {
  const db = readDb();
  res.json({ anonymousReports: db.anonymousReports || [] });
});

app.post('/api/admin/anonymous-reports/:id/status', requireAuth(4), (req, res) => {
  const { id } = req.params;
  const { status, promoteToAlert, severity } = req.body;
  const admin = (req as any).user as User;

  const db = readDb();
  const report = db.anonymousReports?.find((r: any) => r.id === id);
  if (!report) {
    return res.status(404).json({ error: 'Anonymous report not found' });
  }

  report.status = status;

  if (promoteToAlert) {
    if (!db.scamAlerts) db.scamAlerts = [];
    const newAlert = {
      id: `alert-${crypto.randomUUID().substring(0, 8)}`,
      title: `[PROMOTED] ${report.scam_title}`,
      description: report.description,
      severity: severity || 'medium',
      category: report.category,
      reports_count: 1,
      upvotes: 0,
      is_urgent_banner: false,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.scamAlerts.push(newAlert);

    db.adminLogs.push({
      id: `log-${crypto.randomUUID().substring(0, 8)}`,
      admin_id: admin.id,
      admin_name: admin.name,
      action: 'promote_report',
      target_id: report.id,
      details: `Admin verified anonymous report "${report.scam_title}" and promoted it to a global Scam Alert.`,
      created_at: new Date().toISOString()
    });
  } else {
    db.adminLogs.push({
      id: `log-${crypto.randomUUID().substring(0, 8)}`,
      admin_id: admin.id,
      admin_name: admin.name,
      action: 'moderate_report',
      target_id: report.id,
      details: `Admin updated anonymous report "${report.scam_title}" status to "${status}".`,
      created_at: new Date().toISOString()
    });
  }

  writeDb(db);
  res.json({ success: true, report });
});


// Vite Dev Server / Static Production Server integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
