# Northbridge Security & Fraud Forensics Marketplace

Northbridge is a premium, high-fidelity web application designed as a secure, decentralized escrow marketplace for scam protection, structured incident reporting, digital forensics, and professional recovery guidance. It bridges victims of fraud with highly trained, vetted anti-scam specialists.

The application is styled with a highly polished, modern, and mature **Slate-Teal** theme, featuring absolute layout density, meticulous typography, and smooth page transitions.

---

## 🚀 Core Visual & Functional Modules

### 1. Beginner’s Guide Overlay Tour
*   **Feature Overview**: On a user’s first login, an interactive, multi-step React onboarding tour powered by `react-joyride` automatically triggers.
*   **Target Elements**: Seamlessly highlights the **Secure Escrow Contract Workspace**, the **Worldwide Subscription Wallet**, and the **Direct Real-Time Chat Workspace**.
*   **Intelligent Controls**: Fully navigable, can be skipped, and stores a completion flag locally to prevent annoying repetitions in subsequent sessions.

### 2. Worldwide Premium Subscription Engine
*   **Zero-Sandbox Approach**: Transitioned away from mock sandbox credit increments to a professional, simulated worldwide payment modal.
*   **Tiers**: 
    *   **Starter Plan**: For simple assessments.
    *   **Professional Plan**: For active forensics audits.
    *   **Enterprise Shield**: Complete corporate threat tracing.
*   **Regional Currencies**: Fully supports regional pricing calculations in **USD ($)**, **GBP (£)**, **EUR (€)**, **CAD (C$)**, and **AUD (A$)**.
*   **Payment Simulation**: Replicates standard checkout options (Credit/Debit, PayPal, Apple Pay, Google Pay) and features a realistic 4-step secure payment processing gateway (authenticating, verifying, routing 3D Secure, completing).

### 3. Vetted Specialist Services
*   Clients can browse a curated registry of expert service profiles covering **Digital Forensics**, **Incident Reporting**, **Legal Advice**, and **Identity Recovery**.
*   **Escrow Safety**: Initiate contracts with credit stakes locked in secure platform escrows. Funds are held and only disbursed to specialists upon verified client confirmation of completed work.
*   **Flagging Mechanics**: Any listing violating platform guidelines can be flagged, automatically logging a system warning in the administrator's queue.

### 4. Admin Security Command Control
*   Logged in as lead system operator **Depiver Oluwatobi Remilekun**.
*   **Live Analytics**: Rich, responsive telemetry data charts displaying platform-wide revenue cycles and category incidence distributions powered by `recharts`.
*   **Operations Vault**: Issue active cyber threat alerts to the global banner, toggle temporary or permanent service listing locks, and execute administrative user bans to strip bad actors of platform access.

---

## 🛠️ Architecture & Tech Stack

*   **Frontend**: React 19 + TypeScript 5.8 + Vite 6.
*   **Animation Engine**: Sophisticated page transitions and responsive modal entries powered by `motion` (`motion/react`).
*   **Design Utility**: Full **Tailwind CSS v4** styling utilizing strict structural boundaries, native slate-neutral layouts (`bg-[#09090b]`, `border-zinc-800`), and micro-hover responsive feedback.
*   **State Management**: Centralized store managed via **Zustand** with persistent storage synchronization.
*   **Backend Server**: Modular Node.js / Express custom server that proxies requests and serving compiled production files on **Port 3000** with integrated static fallbacks.

---

## 📦 How to Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Launch Development Server
```bash
npm run dev
```
*The dev server automatically boots using `tsx` on port 3000 with hot loading support.*

### 3. Build & Package for Production
```bash
npm run build
```
*Compiles the frontend assets into `dist/` and bundles the custom Express server file to `dist/server.cjs` with optimized Node dependency imports.*

### 4. Start Production Server
```bash
npm run start
```

---

## ☁️ Guide to Deploy to Google Cloud Run

To deploy Northbridge on Google's high-speed, scalable container infrastructure (Google Cloud Run), follow these simple steps:

### Prerequisite Checklist
1. Ensure you have the **Google Cloud SDK (gcloud)** installed on your machine.
2. Ensure you have an active Google Cloud Project with the **Cloud Run** and **Artifact Registry** APIs enabled.
3. Authenticate your CLI session:
   ```bash
   gcloud auth login
   ```

### Step 1: Initialize Project Configuration
Set your default project ID in the CLI:
```bash
gcloud config set project YOUR_PROJECT_ID
```

### Step 2: Build the Production Container
Run Cloud Build to package your full-stack repository into a secure container stored in Google's Artifact Registry:
```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/northbridge-app
```

### Step 3: Deploy to Cloud Run
Deploy the container with a single command. The application will bind to Google's ingress proxy seamlessly:
```bash
gcloud run deploy northbridge-app \
  --image gcr.io/YOUR_PROJECT_ID/northbridge-app \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000
```

### Step 4: Access Your Application
Once the command completes, Cloud Run will output a secure HTTPS URL (e.g., `https://northbridge-app-xxxxx-uc.a.run.app`). 

Open this URL in your browser to experience Northbridge's premium anti-fraud workspace!
