import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Service, Booking, Rating, Message, Transaction, AdminLog, UserRole, ScamAlert } from '../types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure database file and directory exist
function ensureDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData = getSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function getSeedData() {
  const adminId = 'user-admin-123';
  const provider1Id = 'user-provider-1';
  const provider2Id = 'user-provider-2';
  const buyerId = 'user-buyer-1';

  const users: User[] = [
    {
      id: adminId,
      email: 'Olwatobidepiver440@gmail.com',
      name: 'Depiver Oluwatobi Remilekun',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      role: 'super_admin',
      role_level: 5,
      wallet_balance: 25000,
      stripe_connect_id: 'acct_123admin',
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: provider1Id,
      email: 'alex@northbridge.io',
      name: 'Alex Rivera (ScamShield)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      role: 'provider',
      role_level: 3,
      wallet_balance: 1500,
      stripe_connect_id: 'acct_1Rivera',
      created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: provider2Id,
      email: 'elena@forensics.org',
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      role: 'provider',
      role_level: 3,
      wallet_balance: 3800,
      stripe_connect_id: 'acct_2Rostova',
      created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: buyerId,
      email: 'client@northbridge.io',
      name: 'Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
      role: 'user',
      role_level: 2,
      wallet_balance: 6000,
      stripe_connect_id: null,
      created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const passwordHashes: Record<string, string> = {
    [adminId]: hashPassword('Depiver4real'),
    [provider1Id]: hashPassword('Nexus@Provider2025'),
    [provider2Id]: hashPassword('Nexus@Provider2025'),
    [buyerId]: hashPassword('Nexus@Client2025')
  };

  const services: Service[] = [
    {
      id: 'srv-1',
      title: 'Digital Forensics Specialist - Scam Asset Tracing',
      description: 'Comprehensive trace of stolen cryptocurrency assets, fraudulent wire routes, and transaction paths. Includes manual blockchain ledger mapping, visual graphs of wallet links, metadata profiling, and a professional evidentiary report formatted directly for law enforcement and Cyber Crimes submission.',
      price: 850,
      provider_id: provider2Id,
      provider_name: 'Elena Rostova',
      provider_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      category: 'Digital Forensics',
      image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80',
      flags_count: 0,
      availability_status: 'available',
      created_at: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'srv-2',
      title: 'Fraud Incident Reporting & Law Enforcement Filing Assistance',
      description: 'Drafting structured incident profiles and filing packages for regulatory agencies (such as FBI IC3, FTC, and local fraud divisions). We analyze correspondence, trace contact details, draft formal narratives, and provide an escalation checklist to speed up bank freeze responses.',
      price: 450,
      provider_id: provider1Id,
      provider_name: 'Alex Rivera (ScamShield)',
      provider_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      category: 'Incident Reporting',
      image_url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=600&q=80',
      flags_count: 0,
      availability_status: 'available',
      created_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'srv-3',
      title: 'Corporate Scam Awareness & Threat Audit',
      description: 'Defend your enterprise from modern social engineering, executive deepfakes, phishing, and wire fraud schemes. Includes vulnerability audits of operational financial routing, mock training simulations, and custom secure-reporting templates for internal risk mitigation.',
      price: 1200,
      provider_id: provider1Id,
      provider_name: 'Alex Rivera (ScamShield)',
      provider_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      category: 'Scam Prevention',
      image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      flags_count: 0,
      availability_status: 'available',
      created_at: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'srv-4',
      title: 'Identity Theft Recovery & Legal Advisory',
      description: 'Detailed consultation and action planning to restore compromised personal records, credit ratings, and digital logins. Includes drafting bureau dispute letters, initiating protective credit freezes, and legal guidance regarding regulatory identity theft affidavits.',
      price: 350,
      provider_id: provider2Id,
      provider_name: 'Elena Rostova',
      provider_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      category: 'Legal Advice',
      image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
      flags_count: 0,
      availability_status: 'available',
      created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const bookings: Booking[] = [
    {
      id: 'bkg-1',
      service_id: 'srv-1',
      service_title: 'Digital Forensics Specialist - Scam Asset Tracing',
      buyer_id: buyerId,
      buyer_name: 'Sarah Chen',
      provider_id: provider2Id,
      provider_name: 'Elena Rostova',
      status: 'completed',
      price: 850,
      proof_of_completion: 'Asset trace evidence bundle compiled. Frozen on secure ledger hash: QmXoypizjW3WknFixtndZTMYHGJbWf69RDAWBXGf6p7f2a',
      released_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'bkg-2',
      service_id: 'srv-3',
      service_title: 'Corporate Scam Awareness & Threat Audit',
      buyer_id: buyerId,
      buyer_name: 'Sarah Chen',
      provider_id: provider1Id,
      provider_name: 'Alex Rivera (ScamShield)',
      status: 'in_progress',
      price: 1200,
      proof_of_completion: null,
      released_at: null,
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const ratings: Rating[] = [
    {
      id: 'rat-1',
      booking_id: 'bkg-1',
      service_id: 'srv-1',
      rating: 5,
      comment: 'Elena performed an incredible asset trace. She recovered trace transaction paths from the crypto scam and compiled a forensic dossier that the police used to freeze the hacker wallets. Absolute expert!',
      reviewer_name: 'Sarah Chen',
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const messages: Message[] = [
    {
      id: 'msg-1',
      booking_id: 'bkg-2',
      sender_id: buyerId,
      receiver_id: provider1Id,
      content: 'Hello Alex! I want to audit our employee phishing responses. Can you provide the custom templates next week?',
      is_read: true,
      created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'msg-2',
      booking_id: 'bkg-2',
      sender_id: provider1Id,
      receiver_id: buyerId,
      content: 'Hi Sarah! Absolutely. I am designing a phishing drill program. I will need the emails or styles of your internal portal.',
      is_read: true,
      created_at: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'msg-3',
      booking_id: 'bkg-2',
      sender_id: buyerId,
      receiver_id: provider1Id,
      content: 'Great, I will prepare a zip of the brand logos and guidelines. Looking forward to this!',
      is_read: false,
      created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    }
  ];

  const transactions: Transaction[] = [
    {
      id: 'tx-1',
      booking_id: 'bkg-1',
      amount: 850,
      platform_fee: 85,
      provider_payout: 765,
      status: 'released',
      stripe_payment_intent: 'pi_mock_12345abcdef',
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'tx-2',
      booking_id: 'bkg-2',
      amount: 1200,
      platform_fee: 120,
      provider_payout: 1080,
      status: 'escrowed',
      stripe_payment_intent: 'pi_mock_67890ghijkl',
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const adminLogs: AdminLog[] = [
    {
      id: 'log-1',
      admin_id: adminId,
      admin_name: 'Depiver Oluwatobi Remilekun',
      action: 'seed_database',
      target_id: 'system',
      details: 'Initialized Northbridge Intelligence Scam-Awareness & Incident-Reporting marketplace database with secure credentials and expert support listings.',
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const scamAlerts: any[] = [
    {
      id: 'alert-1',
      title: 'AI Executive Voice-Cloning Wire Scam',
      description: 'Scammers are using 3-second audio clips from social media to clone voices of high-level executives, calling finance departments to authorize immediate "confidential emergency" wire transfers.',
      severity: 'critical',
      category: 'AI Engineering',
      reports_count: 42,
      upvotes: 128,
      is_urgent_banner: true,
      status: 'active',
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'alert-2',
      title: 'Fake Hardware Wallet Firmware Phishing Campaign',
      description: 'Phishing emails mimicking Ledger and Trezor support are prompting users to install a "critical security firmware patch" that requests them to type their 24-word recovery seed phrase directly into a malicious browser interface.',
      severity: 'high',
      category: 'Smart Contracts',
      reports_count: 28,
      upvotes: 84,
      is_urgent_banner: false,
      status: 'active',
      created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'alert-3',
      title: 'Fake Job Offers with Compromised Developer SDK Packages',
      description: 'Attackers posing as recruiters on LinkedIn invite blockchain developers to code assessments. They send NPM packages or Github repos containing hidden credentials-stealing and session-hijacking malware.',
      severity: 'high',
      category: 'Infrastructure',
      reports_count: 19,
      upvotes: 56,
      is_urgent_banner: false,
      status: 'active',
      created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'alert-4',
      title: 'Spoofed IC3 Fraud Reporting Portals',
      description: 'Scammers are advertising on search engines for terms like "recover scammed crypto" or "FBI fraud support". Clicking these ads redirects victims to spoofed IC3 portals that ask for upfront "recovery server fees" to track funds.',
      severity: 'medium',
      category: 'Incident Reporting',
      reports_count: 14,
      upvotes: 31,
      is_urgent_banner: false,
      status: 'active',
      created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const anonymousReports: any[] = [
    {
      id: 'anon-rep-1',
      scam_title: 'Unsolicited Discord Crypto Investment DM',
      category: 'Smart Contracts',
      description: 'Received a DM from a fake administrator promoting an exclusive 250% APY staking protocol. Clearly a rug pull or wallet-drainer smart contract.',
      date_encountered: '2026-07-07',
      scammer_details: 'Discord User: AdminCryptoGuru#9483, Website: secure-ledger-rewards.net',
      status: 'verified_threat',
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  return {
    users,
    passwordHashes,
    services,
    bookings,
    ratings,
    messages,
    transactions,
    adminLogs,
    scamAlerts,
    anonymousReports
  };
}

export function readDb() {
  ensureDb();
  const data = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(data);
}

export function writeDb(data: any) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export function getUser(id: string): User | undefined {
  return readDb().users.find((u: any) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return readDb().users.find((u: any) => u.email === email);
}

export function verifyPassword(userId: string, passwordHash: string): boolean {
  const db = readDb();
  return db.passwordHashes[userId] === passwordHash;
}

export function createUser(user: User, passwordRaw: string): User {
  const db = readDb();
  db.users.push(user);
  db.passwordHashes[user.id] = hashPassword(passwordRaw);
  writeDb(db);
  return user;
}

export function updateUserWallet(userId: string, amount: number) {
  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (user) {
    user.wallet_balance = (user.wallet_balance || 0) + amount;
    writeDb(db);
  }
}

export function getServices() {
  return readDb().services;
}

export function createService(service: Service): Service {
  const db = readDb();
  db.services.push(service);
  writeDb(db);
  return service;
}

export function getBookings() {
  return readDb().bookings;
}

export function updateBooking(booking: Booking): Booking {
  const db = readDb();
  const index = db.bookings.findIndex((b: any) => b.id === booking.id);
  if (index !== -1) {
    db.bookings[index] = booking;
    writeDb(db);
  }
  return booking;
}

export function getMessages() {
  return readDb().messages;
}

export function addMessage(msg: Message): Message {
  const db = readDb();
  db.messages.push(msg);
  writeDb(db);
  return msg;
}

export function getTransactions() {
  return readDb().transactions;
}

export function addTransaction(tx: Transaction): Transaction {
  const db = readDb();
  db.transactions.push(tx);
  writeDb(db);
  return tx;
}

export function addAdminLog(log: AdminLog): AdminLog {
  const db = readDb();
  db.adminLogs.push(log);
  writeDb(db);
  return log;
}

export function getScamAlerts(): ScamAlert[] {
  const db = readDb();
  if (!db.scamAlerts) {
    db.scamAlerts = [
      {
        id: 'alert-1',
        title: 'AI Executive Voice-Cloning Wire Scam',
        description: 'Scammers are using 3-second audio clips from social media to clone voices of high-level executives, calling finance departments to authorize immediate "confidential emergency" wire transfers.',
        severity: 'critical',
        category: 'Deepfake Fraud',
        reports_count: 42,
        upvotes: 128,
        is_urgent_banner: true,
        status: 'active',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'alert-2',
        title: 'Fake Hardware Wallet Firmware Phishing Campaign',
        description: 'Phishing emails mimicking Ledger and Trezor support are prompting users to install a "critical security firmware patch" that requests them to type their 24-word recovery seed phrase directly into a malicious browser interface.',
        severity: 'high',
        category: 'Smart Contracts',
        reports_count: 28,
        upvotes: 84,
        is_urgent_banner: false,
        status: 'active',
        created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'alert-3',
        title: 'Fake Job Offers with Compromised Developer SDK Packages',
        description: 'Attackers posing as recruiters on LinkedIn invite blockchain developers to code assessments. They send NPM packages or Github repos containing hidden credentials-stealing and session-hijacking malware.',
        severity: 'high',
        category: 'Infrastructure',
        reports_count: 19,
        upvotes: 56,
        is_urgent_banner: false,
        status: 'active',
        created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'alert-4',
        title: 'Spoofed IC3 Fraud Reporting Portals',
        description: 'Scammers are advertising on search engines for terms like "recover scammed crypto" or "FBI fraud support". Clicking these ads redirects victims to spoofed IC3 portals that ask for upfront "recovery server fees" to track funds.',
        severity: 'medium',
        category: 'Incident Reporting',
        reports_count: 14,
        upvotes: 31,
        is_urgent_banner: false,
        status: 'active',
        created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    db.scamAlerts = db.scamAlerts;
    writeDb(db);
  }
  return db.scamAlerts;
}

export function saveScamAlert(alert: ScamAlert): ScamAlert {
  const db = readDb();
  if (!db.scamAlerts) db.scamAlerts = [];
  const index = db.scamAlerts.findIndex((a: any) => a.id === alert.id);
  if (index !== -1) {
    db.scamAlerts[index] = alert;
  } else {
    db.scamAlerts.push(alert);
  }
  writeDb(db);
  return alert;
}

export function deleteScamAlert(id: string): boolean {
  const db = readDb();
  if (!db.scamAlerts) return false;
  const initialLen = db.scamAlerts.length;
  db.scamAlerts = db.scamAlerts.filter((a: any) => a.id !== id);
  writeDb(db);
  return db.scamAlerts.length < initialLen;
}

export function incrementScamAlertUpvotes(id: string): ScamAlert | undefined {
  const db = readDb();
  const alerts = db.scamAlerts || [];
  const alert = alerts.find((a: any) => a.id === id);
  if (alert) {
    alert.upvotes = (alert.upvotes || 0) + 1;
    writeDb(db);
  }
  return alert;
}

export function incrementScamAlertReports(id: string): ScamAlert | undefined {
  const db = readDb();
  const alerts = db.scamAlerts || [];
  const alert = alerts.find((a: any) => a.id === id);
  if (alert) {
    alert.reports_count = (alert.reports_count || 0) + 1;
    writeDb(db);
  }
  return alert;
}

export function getAnonymousReports(): any[] {
  const db = readDb();
  if (!db.anonymousReports) {
    db.anonymousReports = [
      {
        id: 'anon-rep-1',
        scam_title: 'Unsolicited Discord Crypto Investment DM',
        category: 'Smart Contracts',
        description: 'Received a DM from a fake administrator promoting an exclusive 250% APY staking protocol. Clearly a rug pull or wallet-drainer smart contract.',
        date_encountered: '2026-07-07',
        scammer_details: 'Discord User: AdminCryptoGuru#9483, Website: secure-ledger-rewards.net',
        status: 'verified_threat',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    writeDb(db);
  }
  return db.anonymousReports;
}

export function createAnonymousReport(report: any): any {
  const db = readDb();
  if (!db.anonymousReports) db.anonymousReports = [];
  db.anonymousReports.push(report);
  writeDb(db);
  return report;
}

