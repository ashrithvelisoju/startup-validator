# 🚀 Startup Validator

**AI-Powered Startup Idea Validation Platform**

Validate your startup ideas in seconds with comprehensive AI analysis. Get instant insights on market viability, competitor landscape, risk assessment, and profitability projections.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=flat-square&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square&logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)

---

## ✨ Features

### 🎯 Core Functionality

- **AI-Powered Analysis** — Submit any startup idea and receive a comprehensive 7-dimension validation report
- **Instant Results** — Reports generated in under 30 seconds using advanced AI models
- **Persistent Storage** — All ideas and reports saved to MongoDB for future reference

### 📊 Validation Report Dimensions

Each report includes detailed analysis across 7 key areas:

| Dimension | Description |
|-----------|-------------|
| **Problem Summary** | Core problem the startup solves |
| **Customer Persona** | Target customer archetype and behavior |
| **Market Overview** | Market size, growth trends, TAM estimate |
| **Competitor Analysis** | 3-6 existing market players with insights |
| **Tech Stack** | Recommended technologies and frameworks |
| **Risk Level** | Low / Medium / High viability classification |
| **Profitability Score** | 0-100 likelihood of commercial success |

### 🖥️ User Interface

- **Landing Page** — Clean submission form with real-time validation
- **Dashboard** — Browse all ideas with filtering and sorting
- **Detail View** — Full report with visual hierarchy and color-coded indicators
- **PDF Export** — Download professional reports with branded header/footer
- **404 Page** — Custom error page with navigation links
- **Responsive Design** — Works seamlessly on desktop and mobile (375px+)

### 🔧 Technical Features

- **Smart Filtering** — Filter ideas by risk level (Low/Medium/High)
- **Flexible Sorting** — Sort by date or profitability score (ascending/descending)
- **Delete Confirmation** — Modal dialog prevents accidental deletions
- **Loading States** — Skeleton loaders for async data fetching
- **Error Handling** — Graceful error states with retry options
- **AI Failover** — Automatic model switching with timeout protection

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript |
| **Styling** | Tailwind CSS 3.4 |
| **Backend** | Next.js API Routes |
| **Database** | MongoDB Atlas with Mongoose ODM |
| **AI Provider** | OpenRouter (free tier models) |
| **PDF Generation** | jsPDF + html2canvas |
| **Validation** | Zod schema validation |

---

## 📁 Project Structure

```
startup-validator/
├── app/
│   ├── page.tsx                 # Landing page with submission form
│   ├── layout.tsx               # Root layout with header/footer
│   ├── globals.css              # Global styles + Tailwind
│   ├── not-found.tsx            # Custom 404 page
│   ├── dashboard/
│   │   └── page.tsx             # Ideas dashboard with filters
│   ├── ideas/
│   │   └── [id]/
│   │       └── page.tsx         # Idea detail + report view
│   └── api/
│       └── ideas/
│           ├── route.ts         # POST (create) + GET (list all)
│           └── [id]/
│               └── route.ts     # GET (single) + DELETE
├── lib/
│   ├── mongodb.ts               # MongoDB connection singleton
│   ├── ai.ts                    # AI report generation with failover
│   └── models/
│       └── Idea.ts              # Mongoose schema + model
├── components/                  # Reusable React components
├── public/                      # Static assets
├── .env.local                   # Environment variables
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **MongoDB Atlas** account ([free tier](https://www.mongodb.com/atlas))
- **OpenRouter** API key ([free](https://openrouter.ai/))

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd startup-validator
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local`:
   ```env
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/startup-validator
   OPENROUTER_API_KEY=sk-or-v1-your-key-here
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open the app:**
   ```
   http://localhost:3000
   ```

---

## 📡 API Reference

### Base URL
```
Development: http://localhost:3000/api
Production:  https://your-domain.com/api
```

### Endpoints

#### `POST /api/ideas` — Create New Idea
Submit a startup idea for AI validation.

**Request:**
```json
{
  "title": "AI-powered meal planner for athletes",
  "description": "A subscription service that generates personalized weekly meal plans..."
}
```

**Response (201):**
```json
{
  "_id": "664f1a2b3c4d5e6f7a8b9c0d",
  "title": "AI-powered meal planner...",
  "description": "...",
  "createdAt": "2026-04-08T10:22:00Z",
  "report": {
    "problemSummary": "...",
    "customerPersona": "...",
    "marketOverview": "...",
    "competitorList": ["MyFitnessPal", "Cronometer"],
    "suggestedTechStack": ["Next.js", "FastAPI", "MongoDB"],
    "riskLevel": "Medium",
    "profitabilityScore": 72
  }
}
```

#### `GET /api/ideas` — List All Ideas
Retrieve all ideas with optional filtering and sorting.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `riskLevel` | string | Filter: `Low`, `Medium`, `High` |
| `sortBy` | string | Sort field: `date` or `score` |
| `order` | string | Sort order: `asc` or `desc` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 100) |

#### `GET /api/ideas/:id` — Get Single Idea
Retrieve a specific idea by MongoDB ObjectId.

#### `DELETE /api/ideas/:id` — Delete Idea
Permanently remove an idea and its report.

---

## 🎨 UI Components

### Risk Level Badges
- 🟢 **Low** — Green badge (`bg-green-100`)
- 🟡 **Medium** — Amber badge (`bg-amber-100`)
- 🔴 **High** — Red badge (`bg-red-100`)

### Profitability Score Colors
- **70-100** — Green (high potential)
- **40-69** — Amber (moderate potential)
- **0-39** — Red (low potential)

---

## 📄 PDF Export

Export any validation report as a professionally formatted PDF:

- **Branded header** with title and generation date
- **Executive summary** — Risk level and profitability score
- **Full report sections** — All 7 analysis dimensions
- **Confidential footer** — Generated by Startup Validator
- **Multi-page support** — Handles long reports automatically

**Filename format:** `startup-validation-[id]-[date].pdf`

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `OPENROUTER_API_KEY` | Yes | OpenRouter API key for AI models |
| `NODE_ENV` | No | `development` or `production` |

---

## 🤖 AI Models

The platform uses OpenRouter with automatic failover:

1. **Primary:** `nvidia/nemotron-nano-12b-v2-vl:free`
2. **Backup:** `openai/gpt-oss-20b:free`
3. **Fallback:** `meta-llama/llama-3.2-3b-instruct:free`

Features:
- 25-second timeout per attempt
- Automatic retry with next model on failure
- JSON response cleaning and validation
- Zod schema enforcement

---

## 🗄️ Database Schema

### Collection: `ideas`

```javascript
{
  _id: ObjectId,
  title: String,          // 3-120 chars
  description: String,    // 50-2000 chars
  createdAt: Date,
  updatedAt: Date,
  report: {
    problemSummary: String,
    customerPersona: String,
    marketOverview: String,
    competitorList: [String],      // 1-8 items
    suggestedTechStack: [String],  // 4-8 items
    riskLevel: "Low" | "Medium" | "High",
    profitabilityScore: Number     // 0-100
  }
}
```

### Indexes
- `createdAt: -1` — Sort by newest
- `report.riskLevel: 1` — Filter queries
- `report.profitabilityScore: -1` — Sort by score

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run setup` | Create directory structure |

---

## 🔒 Security Notes

- API keys stored in `.env.local` (gitignored)
- No authentication in MVP (all ideas are public)
- AI calls made server-side only
- Input validation on all endpoints
- MongoDB injection protection via Mongoose

---

## 🚧 Future Roadmap

- [ ] User authentication (NextAuth.js)
- [ ] Private idea libraries
- [ ] Team collaboration
- [ ] Real-time competitor monitoring
- [ ] Stripe payment integration
- [ ] API access tier
- [ ] Mobile app (React Native)

---

## 📝 License

MIT © 2026 Startup Validator

---

<p align="center">
  <strong>Built with ❤️ for founders who move fast</strong>
</p>
