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

# Start production
npm start

# Deploy to Vercel
vercel deploy
```

---

## 📁 Project Structure

```
rejay/
├── app/
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Homepage
│   ├── globals.css               # Global styles
│   └── aircraft/[id]/page.tsx    # Dynamic aircraft pages
├── components/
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
└── public/
    └── videos/                   # Video storage
```

---

## 🎯 Features Overview

- ✅ Responsive Design (320px - 2560px)
- ✅ Smooth Animations (Framer Motion)
- ✅ Aircraft Database (8+ fighters)
- ✅ Comparison Tool (side-by-side specs)
- ✅ Video Gallery (with categories)
- ✅ Detail Pages (/aircraft/[id])
- ✅ Mobile Optimization
- ✅ Accessibility Ready

---

**REJAY - THE MACHINES THAT DOMINATE THE SKIES** ✈️⚡

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
