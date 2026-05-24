# ✦ AI ASTRO — Vedic Cosmic Oracle

A complete web app where users enter their birth details and receive a personalized Vedic astrology reading powered by Claude AI, with Razorpay payment integration, PDF download, and WhatsApp share.

---

## 📦 What's Included

| File | Purpose |
|------|---------|
| `index.html` | Frontend — the cosmic UI users interact with |
| `server.js` | Backend — handles Claude API + Razorpay securely |
| `package.json` | Node.js dependencies |
| `.env.example` | Template for your API keys |

---

## 🚀 Quick Setup (10 Minutes)

### Step 1 — Install Node.js
Download from https://nodejs.org (version 18 or higher)

### Step 2 — Get Your API Keys

#### A. Anthropic API Key (for Claude AI)
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Go to **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-api03-...`)

#### B. Razorpay Keys
1. Go to https://dashboard.razorpay.com
2. Sign up with your business details
3. Go to **Settings → API Keys → Generate Test Key**
4. Copy both:
   - **Key ID** (you have: `rzp_test_SstNZaIxpE91MG`)
   - **Key Secret** (you also need this — keep it private)

### Step 3 — Local Setup

```bash
# 1. Open this folder in terminal
cd ai-astro

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Edit .env and paste your real keys
# (use any text editor — VS Code, Notepad, nano)

# 5. Move index.html into a "public" folder so server can serve it
mkdir public
mv index.html public/

# 6. Start the server
npm start
```

### Step 4 — Test It

Open http://localhost:3000 in your browser. You should see the AI ASTRO app.

Test the full flow:
1. Fill in birth details → submit
2. See your free preview reading
3. Click "Unlock Full Reading"
4. Use Razorpay test card: `4111 1111 1111 1111` · any expiry · any CVV
5. After payment, see the full reading
6. Test PDF download and WhatsApp share

---

## 🌍 Deploy to the Internet (Free)

### Option A — Render.com (recommended, easiest)

1. Push this folder to GitHub (create a free GitHub account)
2. Go to https://render.com → sign up
3. Click **New → Web Service** → connect your GitHub repo
4. Settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add Environment Variables (same as your `.env` file):
   - `ANTHROPIC_API_KEY`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `ADMIN_KEY`
6. Click **Create Web Service** → wait 3 minutes
7. Your live URL: `https://your-app-name.onrender.com`

### Option B — Railway.app

1. Go to https://railway.app → sign in with GitHub
2. **New Project → Deploy from GitHub repo**
3. Add environment variables in **Variables** tab
4. Railway auto-detects Node.js and deploys

### Option C — Vercel (frontend only — needs backend elsewhere)
Best for static sites. The backend needs a different host like Render.

---

## 💳 Going Live (Real Money)

When you're ready to accept real payments:

1. In Razorpay dashboard, complete **KYC verification** (PAN, bank details, GST optional)
2. Switch from **Test mode** to **Live mode**
3. Generate Live API keys (`rzp_live_...`)
4. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in your `.env` (or hosting platform's env vars)
5. Update `RZP_KEY` in `index.html` line ~310 to your live key
6. Restart the server

**Razorpay fees:** 2% per transaction (UPI is free up to ₹2000)

---

## 🔑 Admin Panel (View Orders & Revenue)

After deployment, visit:
```
https://your-app.com/api/admin/orders?key=YOUR_ADMIN_KEY
```

You'll see total orders, revenue, and customer details in JSON.

---

## 📈 Recommended Next Steps

1. **Add a database** — currently orders are in memory; use Supabase (free) or MongoDB Atlas for persistence
2. **Email receipts** — integrate Resend or SendGrid
3. **WhatsApp business API** — auto-send PDF to customer's WhatsApp after payment
4. **YouTube integration** — connect the app to your AI ASTRO YouTube channel
5. **Custom domain** — buy `aiastro.in` from GoDaddy/Namecheap (~₹800/year) and point it to your Render/Railway URL

---

## 💰 Revenue Math

| Users/Day | At ₹99 each | Monthly Revenue |
|-----------|-------------|-----------------|
| 10 | ₹990 | ₹29,700 |
| 50 | ₹4,950 | ₹1,48,500 |
| 100 | ₹9,900 | ₹2,97,000 |
| 200 | ₹19,800 | ₹5,94,000 |

Pair this with your YouTube channel (videos drive traffic → app converts).

---

## ⚠️ Important Notes

- **Never commit your `.env` file** to GitHub — it has your secret keys
- **The Razorpay key in `index.html` is a TEST key** — safe to expose publicly. Live keys ID is also safe in frontend, but never expose the SECRET.
- **Claude API costs ~₹0.20–0.50 per reading** — you charge ₹99, so margin is huge
- **Backup readings** — add database to save user readings so they can re-download anytime

---

## 🙏 Need Help?

If you get stuck on any step, ask Claude (me!) in your next conversation — share the error message and I'll debug it for you.

**Disclaimer:** This app provides astrological readings for entertainment and spiritual guidance only. Always include a disclaimer in your YouTube videos and on the website.

---

✦ AI ASTRO · Powered by Vedic Jyotish & Claude AI ✦
