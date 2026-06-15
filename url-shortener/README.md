# SlickLink - Premium URL Shortener & Analytics Dashboard

SlickLink is a premium, modern URL shortener web application built with Next.js (App Router), Tailwind CSS, and MongoDB. It allows users to shorten long URLs, use custom aliases, and track traffic analytics in real-time.

## Features

1. **URL Shortening**:
   - Paste long URLs and instantly generate short links.
   - Set optional custom aliases (e.g., `slick.lnk/promo2026`).
   - Automatically fetches website titles in the background to name your links.
   - Quick one-click copy with visual success feedback.

2. **Click Tracking & Analytics**:
   - Collects visitor metrics (timestamps, referrer sources, browser user-agents, device types) before redirecting.
   - Dynamic router handles redirection and click capturing server-side.

3. **Premium Dashboard**:
   - Sleek glassmorphism light interface using modern styling tokens.
   - Searchable link index with instant analytics details display.
   - Visual charts (Recharts): Clicks history (14-day line chart), top referrer sources, device breakdowns, browser counts, and recent click details log table.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 (with PostCSS)
- **Database**: MongoDB (via Mongoose)
- **Icons**: Lucide React
- **Data Visualization**: Recharts

## Getting Started

### 1. Environment Configuration

Create a `.env` (or `.env.local`) file in the root directory and configure the database URI and base URL:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/url-shortener
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 2. Install Dependencies

Install the necessary npm packages:

```bash
npm install
```

### 3. Run Development Server

Run the development server locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application dashboard.

### 4. Build for Production

To build the optimized package for deployment:

```bash
npm run build
npm start
```
