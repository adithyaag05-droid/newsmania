# 📰 NewsMania v3.2

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GNews API](https://img.shields.io/badge/GNews-API-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=for-the-badge&logo=vercel)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Your Daily Intelligence Feed — Live news, fake news detection, stock market data, and DS analytics. All in one app.**

[🌐 Live Demo](https://newsmania-alpha.vercel.app) · [🐛 Report Bug](https://github.com/adithyaag05-droid/newsmania/issues) · [✨ Request Feature](https://github.com/adithyaag05-droid/newsmania/issues)

---

*Capstone Project · Adithya AG · Reg: 23DBCAD004 · CMR University · BCA Data Science · 6th Semester*

</div>

---

## 📸 Preview

| News Feed | Fake News Lab | DS Analytics |
|---|---|---|
| Live headlines with credibility scores | ML-powered URL analyser | 6 charts built with Canvas API |

---

## ✨ Features

### 📰 News Feed
- Live headlines via **GNews API v4** + **NewsAPI v2**
- 3-layer CORS proxy fallback chain for maximum uptime
- 8 categories — All, General, Business, Technology, Entertainment, Health, Science, Sports
- Search bar with keyword queries
- Scrolling breaking news ticker (pauses on hover)
- 🔥 **FRESH** badge on articles under 4 hours old
- 25-minute localStorage cache to save API quota
- One-click refresh to clear cache and refetch

### 🛡️ Credibility Verification
- ML engine: **Source Reputation (45%) + NLP (35%) + URL Trust (20%)**
- 60+ source reputation database (Reuters: 90 → Infowars: 5)
- 8 NLP fake-news pattern detectors
- Score out of 100 with colour-coded verdict
- AI analysis text explaining the result
- NLP flags listed when detected

### 🔬 Fake News Lab
- Manual URL/headline analyser
- Full ML score breakdown
- Verification history log (last 12 entries)

### 📈 Stocks Tab
- 4 major indices — NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT
- 12 NSE stocks with sparkline charts
- Live Yahoo Finance data via proxy (mock fallback)
- Real IST market hours status (9:15 AM – 3:30 PM, Mon–Fri)

### 📊 DS Analytics Dashboard
- 6 KPI cards — verifications, avg score, credible%, fake%, users, bookmarks
- Category Distribution — Bar Chart
- Credibility Split — Donut/Pie Chart
- ML Score Trend — Line Chart
- Source Reputation Leaderboard — Horizontal bars
- Activity Heatmap — 24-hour grid
- Score Distribution — Histogram
- All charts built with **HTML5 Canvas API** (zero external chart libraries)

### 🔖 Bookmarks
- Persistent per-browser via localStorage
- Full card view with all actions
- Empty state with helpful message

### 🛡️ Admin Dashboard (`/admin.html`)
- Password-gated entry (admin only)
- **Overview** — 5 stat cards, activity timeline, roles pie chart
- **Users** — Full table with add/delete/toggle-role
- **Activity** — Complete audit log with timestamps
- **Notifications** — Broadcast to All/Users/Admins
- **Publish News** — Add custom articles, view/delete list
- **ML Analytics** — Score histogram, verdict breakdown, trend chart

### 🔐 Auth System
- Register / Sign In with localStorage
- Session persists across reloads
- Activity logging for all user actions
- Admin vs User role separation

---

## 🤖 ML Engine

```
Score = (SourceScore × 0.45) + (NLPScore × 0.35) + (URLScore × 0.20)

Verdicts:
  ≥ 70  →  ✅ Likely Credible        (green)
  45–69 →  ⚠️  Needs Verification    (amber)
  < 45  →  🚨 Potential Fake News    (red)
```

### Source Reputation Database Sample

| Source | Score |
|--------|-------|
| Reuters, AP News | 90 |
| BBC, The Guardian | 83–89 |
| NDTV, The Hindu | 74–79 |
| Fox News | 56 |
| Breitbart | 20 |
| Infowars | 5 |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 + CSS3 | Structure and styling |
| Vanilla JavaScript (ES6+) | All logic, ML engine, charts |
| GNews API v4 | Primary news source |
| NewsAPI v2 | Secondary news source |
| Yahoo Finance (via proxy) | Stock market data |
| HTML5 Canvas API | All 6 analytics charts |
| localStorage | Auth, cache, bookmarks, activity log |
| Google Fonts | Inter, Bebas Neue, JetBrains Mono |
| allorigins + corsproxy + codetabs | CORS proxy fallback chain |

---

## 🚀 Getting Started

### ⚠️ Important — Must use a local server
Never open `index.html` by double-clicking — NewsAPI blocks `file://` protocol.

### Option 1 — Python (no install needed)
```bash
cd newsmania-folder
python -m http.server 8080
```
Open **http://localhost:8080**

### Option 2 — VS Code Live Server
1. Open folder in VS Code
2. Install **Live Server** extension by Ritwick Dey
3. Right-click `index.html` → **Open with Live Server**

### Option 3 — Node.js
```bash
npx http-server -p 8080
```

---

## 📁 Project Structure

```
newsmania/
├── index.html      # Main app (1172 lines)
│                   # News, Stocks, Lab, Analytics, Bookmarks
├── admin.html      # Admin Dashboard (506 lines)
│                   # Protected, admin-only access
├── db.js           # Shared engine (417 lines)
│                   # ML engine, APIs, data store, auth
└── README.md       # This file
```

---

## 🔑 Login Credentials

### Admin Account
| Field | Value |
|-------|-------|
| URL | `/admin.html` |
| Email | `admin@newsmania.com` |
| Password | `admin@newsmania` |

### Demo User Account
| Field | Value |
|-------|-------|
| Email | `user@newsmania.com` |
| Password | `demo123` |

> Both accounts are auto-created on first run. You can also register new accounts.

---

## 🎤 Demo Script (2 minutes)

1. **Open app** → loading animation → news loads automatically
2. **Categories** → click Technology → fresh tech news appears
3. **Verify** → click 🛡️ on any card → credibility bar animates → ML breakdown modal opens
4. **Fake Lab** → paste `https://infowars.com` → score ~18/100 🚨 → paste `https://bbc.com/news` → score ~87/100 ✅
5. **Stocks** → NIFTY prices with sparklines + market status
6. **DS Analytics** → 6 KPIs + 6 Canvas charts all rendered client-side
7. **Admin** → open `/admin.html` → credentials pre-filled → show all 6 panels

---

## 🌐 Deployment

Deployed on **Vercel** — zero config needed for static sites.

```bash
# Deploy via Vercel CLI
vercel --prod
```

Live at: **https://newsmania-alpha.vercel.app**

---

## 📊 API Keys

This project uses free-tier API keys. To use your own:

1. **GNews API** — [gnews.io](https://gnews.io) → free tier, 100 requests/day
2. **NewsAPI** — [newsapi.org](https://newsapi.org) → free tier, 100 requests/day

Update the keys in `db.js`.

---

## 👨‍💻 Author

**Adithya AG**
Reg No: 23DBCAD004 · CMR University Bangalore · BCA Data Science

[![GitHub](https://img.shields.io/badge/GitHub-adithyaag05--droid-181717?style=flat&logo=github)](https://github.com/adithyaag05-droid)
[![Email](https://img.shields.io/badge/Email-adithyaag05%40gmail.com-D14836?style=flat&logo=gmail)](mailto:adithyaag05@gmail.com)
[![Live Demo](https://img.shields.io/badge/Live-newsmania--alpha.vercel.app-000000?style=flat&logo=vercel)](https://newsmania-alpha.vercel.app)

---

## 📝 License

MIT License — feel free to use this project for learning or building upon it.
