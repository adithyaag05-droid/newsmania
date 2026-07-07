# NEWSMANIA v3.2 — Capstone Project
### Adithya AG · Reg: 23DBCAD004 · CMR University · BCA Data Science · 6th Semester

---

## 🚀 HOW TO RUN (Important — must use a local server)

### Option 1: Python (Easiest — no install needed)
```bash
cd /path/to/newsmania-folder
python -m http.server 8080
```
Open browser → **http://localhost:8080**

### Option 2: VS Code Live Server
1. Open the folder in VS Code
2. Install "Live Server" extension by Ritwick Dey
3. Right-click `index.html` → **Open with Live Server**

### Option 3: Node.js
```bash
npx http-server -p 8080
```

> ⚠️ **Never open index.html by double-clicking** — NewsAPI blocks file:// protocol.
> Always use one of the server methods above.

---

## 🔑 LOGIN CREDENTIALS

### Admin Account (Full Access)
| Field | Value |
|-------|-------|
| URL | Open `admin.html` in browser |
| Email | `admin@newsmania.com` |
| Password | `admin@newsmania` |
| Name | Adithya AG |
| Reg No | 23DBCAD004 |

### Demo User Account
| Field | Value |
|-------|-------|
| Email | `user@newsmania.com` |
| Password | `demo123` |

> Both accounts are auto-created on first run. You can also Register new accounts.

---

## 📁 Project Files

```
newsmania/
├── index.html     ← Main app (1172 lines) — News, Stocks, Lab, Analytics, Bookmarks
├── admin.html     ← Admin Dashboard (506 lines) — Protected, admin-only
├── db.js          ← Shared engine (417 lines) — ML, APIs, Data Store
└── README.md      ← This file
```

---

## ✨ All Features

### 📰 News Tab
- Live headlines via GNews API + NewsAPI (3 CORS proxy fallback chain)
- 8 categories: All, General, Business, Technology, Entertainment, Health, Science, Sports
- Search bar (navbar + hero) with keyword queries
- Breaking news ticker (scrolling, pauses on hover)
- 🔥 FRESH badge on articles < 4 hours old
- 25-min localStorage cache to save API quota
- Refresh button clears cache and refetches

### 🃏 News Card Design
- Full-width image (200px) with zoom on hover
- Source name + domain + time overlaid on image
- Category pill on image corner
- Title (2 lines, turns blue on hover)
- Description (3 lines, readable line-height)
- **Three action buttons in one row**: ↗ Read · 🛡️ Verify · 💡 Summary
- 🔖 Bookmark icon (top-right on image)
- Credibility bar slides in **only after Verify is clicked**

### 🛡️ Verify / Credibility Check
- ML Engine: Source Reputation (45%) + NLP (35%) + URL Trust (20%)
- 60+ source reputation database (Reuters:90 → Infowars:5)
- 8 NLP fake-news patterns (sensational keywords, conspiracy phrases, ALL-CAPS)
- Score out of 100 with colour-coded verdict
- AI Analysis text explaining the result
- NLP flags listed when detected

### 💡 AI Summary
- Auto-generates summary from title, description, source, date
- Includes ML credibility score in summary
- Link to read full article

### 📈 Stocks Tab
- 4 major indices: NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT
- 12 NSE stocks with sparkline charts
- Live Yahoo Finance data via proxy (mock fallback)
- Real IST market hours status (9:15 AM – 3:30 PM, Mon–Fri)
- Market news section (live from API)

### 🔬 Fake News Lab
- Manual URL/headline analyser
- Full ML breakdown shown
- Verification history log (last 12)

### 📊 DS Analytics
- 6 KPI cards (verifications, avg score, credible%, fake%, users, bookmarks)
- Category Distribution — Bar Chart (Canvas)
- Credibility Split — Donut/Pie Chart (Canvas)
- ML Score Trend — Line Chart (Canvas)
- Source Reputation Leaderboard — Horizontal bars
- Activity Heatmap — 24-hour grid (Canvas)
- Score Distribution — Histogram (Canvas)

### 🔖 Bookmarks
- Persistent per-browser (localStorage)
- Full card view with all actions
- Empty state with helpful message

### 🛡️ Admin Dashboard (admin.html)
- Password-gated entry (admin only)
- **Overview**: 5 stat cards, activity timeline chart, roles pie chart, recent activity log
- **Users**: Full table with add/delete/toggle-role, modal for new user creation
- **Activity**: Complete audit log with timestamps, clear button
- **Notifications**: Broadcast to All/Users/Admins with sent history
- **Publish News**: Add custom articles, view/delete published list
- **ML Analytics**: Score histogram, verdict breakdown, trend chart, recent verify log

### 🔐 Auth System
- Register / Sign In with localStorage
- Passwords base64 encoded
- Session persists across reloads (localStorage)
- Activity logging for all user actions
- Admin vs User role separation

---

## 🤖 ML Engine Details

```
Score = (SourceScore × 0.45) + (NLPScore × 0.35) + (URLScore × 0.20)

Verdicts:
  ≥ 70 → ✅ Likely Credible   (green)
  45-69 → ⚠️ Needs Verification (amber)
  < 45  → 🚨 Potential Fake News (red)
```

### Source Database Sample
| Source | Score |
|--------|-------|
| Reuters, AP News | 90 |
| BBC, Guardian | 83-89 |
| NDTV, Hindu | 74-79 |
| Fox News | 56 |
| Breitbart | 20 |
| Infowars | 5 |

---

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3 (CSS Variables), Vanilla JavaScript
- **APIs**: GNews API v4, NewsAPI v2, Yahoo Finance (stocks)
- **CORS**: allorigins.win → corsproxy.io → codetabs.com (fallback chain)
- **Charts**: HTML5 Canvas API (no external library)
- **Storage**: Web localStorage (no backend, no database)
- **Fonts**: Inter, Bebas Neue, JetBrains Mono (Google Fonts)

---

## 🎤 Demo Script (2 minutes)

1. **Open app** → loading animation → news loads automatically
2. **Category tabs** → click Technology → fresh tech news
3. **Verify** → click 🛡️ on any card → credibility bar animates in → modal opens with ML breakdown
4. **Fake Lab** → paste `https://infowars.com` → score ~18/100 🚨 → paste `https://bbc.com/news` → score ~87/100 ✅
5. **Stocks** → click Stocks tab → live/mock NIFTY prices with sparklines
6. **DS Analytics** → 6 KPIs + 6 charts all rendered with Canvas API
7. **Admin** → open admin.html → credentials pre-filled → Enter → show all 6 panels

---

*Developed by Adithya AG · 23DBCAD004 · CMR University Bangalore*
