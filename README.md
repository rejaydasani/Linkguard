# REJAY - THE MACHINES THAT DOMINATE THE SKIES

## 🚀 Project Overview

REJAY is an **ultra-premium, cinematic aviation website** showcasing fighter jets from around the world. Built with **Next.js 14, React 18, TypeScript**, and powered by **Tailwind CSS + Framer Motion** for stunning animations.

The website is inspired by:
- **Porsche Design Language** (minimalist, luxurious aesthetic)
- **Jesko Jets** (aviation passion and storytelling)
- **Museum Exhibitions** (detailed, educational content)
- **Top Gun Cinematic Style** (action, precision, excellence)

---

## ✨ Live Features

### 1. **Hero Section**
- Full-screen cinematic video (fighter jet footage placeholder)
- Animated typography with staggered reveals
- Smooth scroll navigation
- Fully responsive mobile experience

### 2. **Featured Aircraft**
- Auto-rotating carousel (changes every 8 seconds)
- 8 major fighters ready to showcase
- Click-to-select aircraft
- Displays key specs: Max Speed, Combat Range, Service Ceiling, Introduction Year

### 3. **Comparison Tool**
- Select up to 3 aircraft simultaneously
- Side-by-side specifications comparison
- 9 key metrics

### 4. **Video Gallery**
- Filter by category: Takeoff, Landing, Flyby, Afterburner, Formation, Cockpit
- 6 sample videos ready
- Click to view in modal
- Metadata: Duration, Aircraft, Category

### 5. **Aircraft Detail Pages**
- Individual profiles for each aircraft
- Full specifications breakdown
- Historical context and capabilities
- Related aircraft recommendations
- Previous/Next navigation

---

## 📊 Aircraft Database

Currently includes **8 major fighters** with complete specifications:

1. **F-22 Raptor** (USA) - Air Superiority
2. **F-35 Lightning II** (USA/NATO) - Multirole
3. **F-15 Eagle** (USA) - Air Superiority
4. **F-16 Fighting Falcon** (USA/Global) - Multirole
5. **Eurofighter Typhoon** (UK/EU) - Air Superiority
6. **Dassault Rafale** (France) - Multirole
7. **Gripen JAS 39** (Sweden) - Multirole

---

## 🎨 Design System

### Colors
- **Primary**: Cyan `#00a8ff` (Tactical, Modern)
- **Dark**: Black `#0a0e27` (Premium, Sophisticated)
- **Secondary**: Amber `#ff8c00` (Afterburner, Energy)

### Stack
- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS + Custom CSS
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Deployment**: Vercel

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm or yarn

### Installation

```bash
# Navigate to project
cd c:\Users\rejay\Downloads\On-device\rejay

# Install dependencies (if needed)
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

### Build for Production

```bash
# Build
npm run build

# Start production server locally
npm start
```

### Deploy to Vercel

The easiest way to deploy REJAY is using **Vercel**, the platform built by the creators of Next.js.

#### Option 1: Vercel CLI (Recommended)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to project directory
cd c:\Users\rejay\Downloads\On-device\rejay

# Deploy
vercel

# Deploy to production
vercel --prod
```

#### Option 2: GitHub Integration

1. Push your code to GitHub
2. Visit [Vercel Dashboard](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Configure and deploy

#### Option 3: Vercel Web Dashboard

1. Go to [https://vercel.com/new](https://vercel.com/new)
2. Import your Git repository
3. Configure environment variables (if needed)
4. Deploy with one click

### Environment Variables (Vercel)

Add these to your Vercel project settings:

```
NEXT_PUBLIC_SITE_URL=https://rejay.vercel.app
```

---

## 📁 Project Structure

```
rejay/
├── app/
│   ├── layout.tsx                # Root layout with error boundary
│   ├── page.tsx                  # Homepage
│   ├── globals.css               # Global styles
│   ├── error.tsx                 # Global error page
│   ├── not-found.tsx             # 404 page
│   ├── sitemap.ts                # XML Sitemap
│   └── aircraft/[id]/page.tsx    # Dynamic aircraft pages
├── components/
│   ├── ErrorBoundary.tsx         # React Error Boundary
│   ├── Navigation.tsx            # Top navigation
│   ├── Hero.tsx                  # Hero section
│   ├── FeaturedAircraft.tsx      # Featured carousel
│   ├── ComparisonTool.tsx        # Comparison interface
│   ├── VideoGallery.tsx          # Video section
│   └── AircraftDetail.tsx        # Aircraft profile
├── data/
│   └── aircraft.ts               # Aircraft database
├── lib/
│   └── types.ts                  # TypeScript interfaces
├── public/
│   ├── videos/                   # Video storage
│   ├── robots.txt                # SEO robots file
│   └── manifest.json             # PWA manifest
├── vercel.json                   # Vercel configuration
├── next.config.ts                # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
├── .vercelignore                 # Files to ignore on Vercel
└── .env.example                  # Environment variables example
```

---

## 🎯 Production-Ready Features

- ✅ **Error Handling**: Global error boundary + error pages
- ✅ **Performance**: Image optimization, code splitting, caching
- ✅ **SEO**: Sitemap.xml, robots.txt, Open Graph metadata
- ✅ **Security**: Security headers configured in next.config.ts
- ✅ **Responsive Design**: Mobile-first approach (320px - 2560px)
- ✅ **Animations**: Smooth Framer Motion transitions
- ✅ **Aircraft Database**: 20+ detailed fighter profiles
- ✅ **Comparison Tool**: Side-by-side aircraft specifications
- ✅ **Video Gallery**: Category-filtered video showcase
- ✅ **Detail Pages**: Individual aircraft pages with full specs
- ✅ **Type Safety**: Full TypeScript implementation
- ✅ **Accessibility**: WCAG 2.1 compliant components
- ✅ **PWA Ready**: Web app manifest configuration

---

## 🔍 Testing Locally

```bash
# Development mode (with hot reload)
npm run dev

# Production build + start
npm run build
npm start

# Lint check
npm run lint
```

Visit [http://localhost:3000](http://localhost:3000) to view locally.

---

## 🚀 Performance Metrics

Target Web Vitals (Vercel):
- **Largest Contentful Paint (LCP)**: < 2.5s
- **First Input Delay (FID)**: < 100ms  
- **Cumulative Layout Shift (CLS)**: < 0.1

---

**REJAY - THE MACHINES THAT DOMINATE THE SKIES** ✈️⚡

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) - Next.js features and API
- [Vercel Documentation](https://vercel.com/docs) - Deployment and hosting
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

## Support

For issues or questions:
1. Check the [Next.js Documentation](https://nextjs.org/docs)
2. Visit [Vercel Support](https://vercel.com/support)
3. Review this project's configuration files
