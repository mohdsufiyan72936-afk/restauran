# 🍽️ RubanCore — Advanced Restaurant Website

> A production-ready, high-conversion restaurant web app built with HTML5, Tailwind CSS, and Vanilla JavaScript.

## ✨ Features

- 🛒 **Complete Ordering System** - Add to cart, checkout, order history
- 📱 **Progressive Web App (PWA)** - Installable, offline-capable
- 🎨 **Modern UI/UX** - Dark mode, smooth animations, mobile-first
- 📊 **Admin Dashboard** - Analytics, menu management, order tracking
- 📅 **Table Booking** - Reserve tables with date/time selection
- 📸 **Gallery** - Restaurant photos and ambiance
- ⭐ **Reviews System** - Customer reviews and ratings
- 🔗 **Google Sheets Integration** - Store all data in spreadsheets
- 📧 **WhatsApp Integration** - Direct messaging for orders

## 📁 Project Structure

```
/restaurant
├── index.html              ← Main HTML shell
├── manifest.json           ← PWA manifest
├── sw.js                   ← Service Worker (offline support)
├── google-apps-script.js   ← Backend template for Google Sheets
├── /data
│   └── menu.json           ← Menu items data source
├── /js
│   ├── app.js              ← Main controller & all pages
│   ├── state.js            ← Central state management
│   ├── api.js              ← JSON + Google Sheets API layer
│   └── ui.js               ← Reusable UI helpers
└── README.md
```

## 🚀 Quick Start

### Option 1: Direct (Static Server)
```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve .

# Using VS Code
Install "Live Server" extension → Right click index.html → Open with Live Server
```
Then open: http://localhost:8080

> ⚠️ Must be served via HTTP (not file://) for ES modules and Service Worker to work.

---

## 🔗 Google Sheets Integration

### Step 1: Create your Spreadsheet
1. Go to [Google Sheets](https://sheets.google.com) → New spreadsheet
2. Copy the spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/**SHEET_ID**/edit`

### Step 2: Deploy Apps Script
1. Go to [script.google.com](https://script.google.com)
2. Create a new project → paste the entire `google-apps-script.js` file
3. Replace `YOUR_SPREADSHEET_ID_HERE` with your real ID
4. Click **Deploy** → **New Deployment** → **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the deployment URL

### Step 3: Connect to frontend
In `js/api.js`, replace:
```js
const SHEETS_API_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
```
With your actual deployment URL.

---

## 🔐 Admin Features

### Admin Login
- Click the lock icon in the header to access admin login
- Default password: `admin123` (change in `js/app.js` → `handleAdminLogin`)
- Once logged in, the Admin menu item appears in the sidebar

### Admin Panel Features
- **Analytics Dashboard**: View total orders, revenue, top items, weekly charts
- **Menu Management**: View all menu items, toggle featured status
- **Data Storage**: All data (orders, bookings, reviews, gallery) stored in Google Sheets

### Google Sheets Structure
The app creates these sheets automatically:
- **Orders**: Customer orders with timestamps
- **Bookings**: Table reservations
- **Reviews**: Customer reviews and ratings
- **Gallery**: Restaurant photos
- **Menu**: Menu items (if using Sheets for menu data)
- **Analytics**: Summary data
- **Events**: User interactions

---

## ✨ Features

| Feature | Status |
|---|---|
| JSON menu loading | ✅ |
| Search (debounced) | ✅ |
| Category filter | ✅ |
| Price range filter | ✅ |
| Rating filter | ✅ |
| Sort (price, rating, popularity) | ✅ |
| Dark / Light mode | ✅ |
| Favorites (localStorage) | ✅ |
| Cart with qty controls | ✅ |
| Item detail modal | ✅ |
| Skeleton loading | ✅ |
| Toast notifications | ✅ |
| WhatsApp integration | ✅ |
| Offer popup | ✅ |
| Admin panel + analytics | ✅ |
| Admin login/password | ✅ |
| Table booking system | ✅ |
| Gallery page | ✅ |
| Reviews system | ✅ |
| Google Sheets menu storage | ✅ |
| Google Sheets bookings | ✅ |
| Google Sheets reviews | ✅ |
| Google Sheets gallery | ✅ |
| PWA (offline support) | ✅ |
| Google Sheets backend | ✅ |
| Responsive (mobile-first) | ✅ |
| SEO meta tags | ✅ |

---

## 🎨 Customisation

### Change restaurant name/colors
- In `index.html`: update `<title>`, meta description, and branding text
- In `tailwind.config` (inside index.html): update theme colors
- Replace `#f97316` (orange) with your brand color throughout

### Update contact info
Search and replace in `index.html` and `js/app.js`:
- `919999999999` → your WhatsApp number
- `user@ruban.com` → your email

### Add real menu images
In `data/menu.json`, replace `image` URLs with your own hosted images.

---

## 📱 PWA Installation
The app supports "Add to Home Screen" on Android and iOS.
- Android: Chrome → Menu → "Add to Home screen"
- iOS: Safari → Share → "Add to Home Screen"

---

## 🏗️ Tech Stack
- **HTML5** — Semantic structure, SEO-ready
- **Tailwind CSS** (CDN) — Utility-first styling + dark mode
- **Vanilla JS** (ES Modules) — No framework dependencies
- **JSON** — Local menu data source
- **Google Apps Script** — Serverless backend for Sheets

---

Built with ❤️ using the **Ruban Core** restaurant conversion system.
