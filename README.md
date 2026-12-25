# EstateHub – Real Estate Listing Portal 🏡

[![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?style=for-the-badge&logo=github)](https://rikesvijay948.github.io/EstateHub-Real-Estate-Listing-Portal/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/Vanilla%20JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> A modern, responsive, commercial-grade Real Estate Portal built exclusively with **pure HTML5, CSS3, and vanilla JavaScript** without any external UI frameworks or server-side dependencies. Features complete client-side database simulation via browser `localStorage`.

🌐 **Live Demo:** [https://rikesvijay948.github.io/EstateHub-Real-Estate-Listing-Portal/](https://rikesvijay948.github.io/EstateHub-Real-Estate-Listing-Portal/)

---

## ✨ Features

- **🏠 Interactive Hero Search**: Quick filter by listing type (Buy/Rent), city, property category, bedrooms, and maximum budget with direct query synchronization to the listing directory.
- **🔍 Multi-Facet Filter Engine**: Real-time filtering across keyword search, listing type, Indian cities (Mumbai, Bangalore, Hyderabad, Chennai, Pune, Goa, etc.), property type, price sliders, bedrooms (1–4+ BHK), area, and amenities.
- **🔀 Grid / List View Layout Toggle**: Switch dynamically between spacious 3-column cards and detailed horizontal list-view cards with quick filter chips (Under ₹1 Cr, For Rent, Apartments, Villas, 3+ BHK).
- **🌓 Dark Mode & Light Mode**: Complete theme toggle with adaptive color palettes, smooth transition variables, and localStorage persistence.
- **⚖️ Side-by-Side Property Comparison & Best Value Highlighting**: Compare up to 3 properties simultaneously via a floating dock, highlighting the best unit-area rate, year built, furnishing status, and offering 1-click CSV export.
- **⌨️ Global Ctrl+K Quick Search Command Palette**: Instant portal-wide keyboard search (`Ctrl+K` / `Cmd+K` / `/`) across live property listings, cities, and key workflows with arrow-key navigation.
- **🧭 Section Jump Navigation & Back-to-Top UX**: Sticky section jump pills on property details (`Overview`, `Valuation`, `Neighborhood`, `Virtual Tour`, `EMI Estimator`, `Reviews`) plus a portal-wide smooth scroll-to-top button.
- **🖨️ Printable Property Brochure**: One-click printable real estate sales flyer with clean `@media print` styling, hiding unnecessary UI elements and highlighting photos, specs, and agent details.
- **🌟 Verified Customer Reviews & Ratings**: Interactive 5-star rating submission form, calculated averages, and persistent review lists.
- **🕒 Recently Viewed Properties**: Automated browsing history tracking displayed on homepage and listing details with clear history controls.
- **📅 Schedule Site Tour Booking**: In-person or live video tour appointment scheduler with date picker, time slots, and dashboard management.
- **🚆 Neighborhood & Nearby Landmarks**: Proximity explorer with category pills (Transit, Schools, Healthcare, Shopping, Dining), verified distance badges (km), and commute estimates.
- **💱 Live Multi-Currency Converter**: Convert prices on-the-fly across **INR (₹)**, **USD ($)**, **EUR (€)**, **AED (د.إ)**, and **GBP (£)** without page reloads.
- **📐 Area Measurement Unit Converter**: Live area measurement conversion across **Square Feet (sq.ft)**, **Square Meters (sq.m)**, and **Square Yards / Gaj (sq.yd)** with automatic localStorage persistence.
- **🏛️ Interactive 360° Virtual Room Tour & Floor Plan Hotspot Explorer**: Switch seamlessly between rooms (Living & Dining Hall, Master Suite, Gourmet Kitchen, Sky Deck, Executive Study). Features interactive pulsating architectural hotspots revealing materials, soundproof glazing, and climate specs, alongside dynamic dimensions and unit conversion.
- **📉 Price Drop Alert Subscription & Notification Manager**: Set customizable price reduction triggers (Any cut, 5% drop, 10% discount, or custom target price) with instant prefilled contact details. Managed via a dedicated dashboard tab with live price cut detection.
- **📊 Comprehensive Mortgage & Purchase Cost Estimator**: Real-time down payment slider (10% to 50%), estimated 6.5% government stamp duty & registration fee calculation, multi-colored principal/interest amortization bar, and total cash outflow breakdown.
- **📱 Sticky Mobile Quick-Action Bar**: Docked bottom action bar on mobile viewports featuring live price, direct WhatsApp prefilled chat, one-touch phone calling, instant tour booking, and wishlist toggle.
- **📁 Client-Side CSV & JSON Export Engine**: Pure vanilla client-side export to Excel-compatible CSV (with UTF-8 BOM `\uFEFF`) and formatted JSON for listings, search results, and agent inventory management.
- **📲 Interactive Property Share & QR Code**: 1-click sharing across WhatsApp (with pre-filled property specs), X/Twitter, LinkedIn, Facebook, Email, native Web Share API device fallback, and dynamic QR Code generation for instant mobile viewing.
- **🖼️ Fullscreen Image Gallery Lightbox**: Immersive full-viewport lightbox viewer with keyboard navigation (Left/Right arrow keys, Escape), photo counters, and thumbnail filmstrip.
- **🔔 Saved Search Alerts & Manager**: Save complex filter criteria with 1 click, track live matching inventory in real-time, and re-run searches instantly from the Dashboard.
- **💰 Financial Calculator**: Real-time Home Loan EMI calculator with sliders for principal, interest rate, and tenure.
- **🤖 Floating AI Property Concierge Chatbot**: Available across all pages; parses natural language queries against live `localStorage` inventory (city, BHK, rentals, budget thresholds) and persists session chat history.
- **📈 City Price Benchmarks & 10-Year Buy vs. Rent ROI Analyzer**: Interactive homepage market intelligence bar chart computed live from verified listings plus a 10-year home appreciation vs. rent outflow break-even calculator.
- **❤️ Favorites Wishlist, Analytics & Buyer Notes**: Portfolio summary metrics (saved count, total asking value, average area), priority decision tags, custom buyer annotations (`localStorage`), and 1-click wishlist CSV export.
- **💳 Home Loan Eligibility & Budget Finder**: Interactive affordability calculator on the directory calculating safe FOIR EMI capacity, eligible loan principal, and 1-click max-budget listing filtering.
- **✍️ Full Property CRUD & Live Quality Scorer**: Add, edit, view, and delete property listings with real-time image URL thumbnail previews, multi-unit area conversion helpers, and a live 0–100% listing completeness meter.
- **📊 Agent Dashboard & Portfolio Analytics**: Interactive dashboard showcasing metrics, property inventory CRUD, inquiries, site tours, saved searches, price alerts, plus live **Portfolio Valuation, Category Mix, and Lead Conversion Funnel** analytics.
- **📉 Market Valuation Snapshot & 5-Year SVG Sparkline**: Compares per-unit property rates against city peers, estimates monthly rental yield (~3.6% p.a.), and renders a responsive 5-year locality appreciation trend chart on property details.
- **📬 Customer Inquiry & Interactive Support Hub**: "Contact Agent" inquiry modal plus a dedicated Contact page featuring live FAQ keyword search, Expand/Collapse controls, and 1-click regional advisory hub routing.
- **🔐 Authentication & Password Strength UX**: Client-side session management with 1-click **Demo Agent** / **Demo Buyer** login, password show/hide toggles, and real-time password strength & confirmation feedback.
- **📱 Responsive & Accessible**: Mobile navigation drawer, fluid typography, subtle shadows, and responsive layouts across desktops, tablets, and phones.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Structure** | Semantic HTML5 |
| **Styling** | Modern CSS3 (CSS Variables, Flexbox, CSS Grid, Responsive Breakpoints, Custom Animations) |
| **Logic** | Vanilla JavaScript (ES6+ Modules, DOM API, Custom Events) |
| **Persistence** | Browser `localStorage` API |
| **Hosting** | GitHub Pages |

---

## 📂 Project Architecture

```
EstateHub/
│
├── index.html              # Landing page (Hero search, Featured, Cities, Testimonials, CTA)
├── properties.html         # Property catalog with real-time multi-filter sidebar & sorting
├── property-details.html   # Detailed property view, image gallery, EMI calculator, & inquiry modal
├── add-property.html       # Dual-mode Add/Edit property submission form
├── favorites.html          # Saved wishlist properties management
├── dashboard.html          # Seller & agent dashboard (Analytics, Inventory CRUD, Inquiries)
├── login.html              # Authentication sign-in with 1-click demo logins
├── register.html           # User registration flow
├── contact.html            # Contact advisory team, regional hubs, and interactive FAQ
│
├── css/
│   └── style.css           # Global stylesheet with design system tokens & responsive queries
│
├── js/
│   ├── data.js             # Realistic sample properties, agent profiles, and initial data
│   ├── storage.js          # LocalStorage database controller & CRUD operations
│   ├── auth.js             # Session management, simulated auth, and route protection
│   ├── app.js              # Shared UI components (Navigation, Toasts, Modals, Card Builder, Currency)
│   ├── properties.js       # Search, filter, sorting, and pagination logic
│   ├── details.js          # Gallery slider, specs, inquiry modal, and EMI calculator
│   └── dashboard.js        # Analytics metrics, inventory management, and lead tracking
│
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

### Method 1: Direct File Access
1. Clone the repository:
   ```bash
   git clone https://github.com/rikesvijay948/EstateHub-Real-Estate-Listing-Portal.git
   ```
2. Open `index.html` directly in any modern web browser.

### Method 2: Local HTTP Server
Using Python:
```bash
python -m http.server 3000
```
Then visit `http://localhost:3000` in your browser.

Using VS Code:
Right-click `index.html` and choose **"Open with Live Server"**.

---

## 💾 LocalStorage Keys

The simulated client-side database manages state under the following keys:
- `estatehub_properties`: Catalog of all properties.
- `estatehub_users`: Registered user accounts.
- `estatehub_current_user`: Currently active user session.
- `estatehub_favorites`: Array of favorited property IDs.
- `estatehub_inquiries`: Customer messages and leads sent to agents.
- `estatehub_compare`: Active property IDs in the comparison queue.
- `estatehub_reviews`: Verified customer ratings and feedback.
- `estatehub_recently_viewed`: Browsing history of viewed properties.
- `estatehub_tours`: Scheduled in-person and video tour bookings.
- `estatehub_saved_searches`: Saved search criteria and instant alert configurations.
- `estatehub_price_alerts`: Price drop subscriptions with target thresholds and contact channels.
- `estatehub_wishlist_notes`: Personal buyer annotations and priority tags attached to favorited properties.
- `estatehub_currency`: Selected display currency (INR, USD, EUR, AED, GBP).
- `estatehub_area_unit`: Selected measurement unit (`sqft`, `sqm`, `sqyd`).
- `estatehub_view_mode`: Preferred catalog layout (`grid` or `list`).
- `estatehub_theme`: Active visual mode (`light` or `dark`).

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
