<div align="center">

  <img src="./docs/logo.png" alt="NeuralHire Logo" width="100" />

  # NeuralHire

  ### Your AI Recruitment Engine

  [![Gemini AI](https://img.shields.io/badge/Gemini_AI-2.5_Flash-7c3aed?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
  [![React](https://img.shields.io/badge/React-19-10b981?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-a78bfa?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-Express-10b981?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-7c3aed?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
  [![License](https://img.shields.io/badge/License-Personal_Project-06ffa5?style=for-the-badge)](./LICENSE)

  > **AI-powered talent matching platform** — paste a job spec, let Gemini AI extract the requirements, then watch the neural engine rank, score, and explain every candidate.

  ---

  ![NeuralHire Hero](./docs/hero_banner.png)

</div>

---

## 🧠 What is NeuralHire?

**NeuralHire** is a full-stack personal project that combines **conversational AI** with **intelligent talent matching**. Paste or upload any project brief or job description, and the platform instantly:

- 🔍 **Extracts** required skills, experience, and timelines using **Google Gemini 2.5 Flash**
- 🎯 **Ranks** every candidate with a similarity score and detailed AI reasoning
- 👥 **Predicts** team synergy with a chemistry score and risk breakdown
- 💡 **Surfaces** hidden talent through proactive AI spotlight alerts
- 📊 **Generates** executive BI reports for stakeholder presentations

---

## ✨ Key Features

![Features Grid](./docs/features_grid.png)

| Feature | Description |
|---------|-------------|
| 🧠 **Neural Match Engine** | Gemini AI ranks candidates by skill alignment with 0–100% scores and personalized reasoning |
| 👥 **Team Chemistry AI** | Select a team and get an AI prediction of collaboration potential, risks, and bottlenecks |
| 💡 **Talent Spotlight** | Proactive AI alerts for overlooked talent — cross-dept moves, new certs, upskills |
| 📊 **Executive BI Report** | Visual analytics dashboard with skill coverage, score distribution, and availability timeline |
| 💬 **AI Chat Interface** | Conversational Gemini chat that understands your project context and answers follow-ups |
| 📎 **Document Upload** | Drag-and-drop `.txt`, `.md`, `.pdf` files or paste recruitment emails directly |

---

## 🚀 How It Works

![Workflow Diagram](./docs/workflow.png)

```
1. Paste Job Spec / Upload Doc
        ↓
2. Gemini AI Extracts Skills, Experience & Timeline
        ↓
3. Neural Engine Ranks All Candidates (0–100%)
        ↓
4. Team Chemistry Analysis (select members → AI synergy score)
        ↓
5. Talent Spotlight Alerts + Executive BI Report
```

**Demo credentials:** `demo@neuralhire.ai` / `123456`

---

## 🛠️ Technology Stack

![Tech Stack](./docs/tech_stack.png)

### Frontend
| Tech | Version | Purpose |
|------|---------|---------|
| **React** | 19 | UI framework |
| **TypeScript** | 5 | Type safety |
| **TailwindCSS** | 4 (Vite plugin) | Utility-first styling |
| **Framer Motion** | Latest | Animations |
| **Vite** | 6 | Build tool + HMR |
| **Lucide React** | Latest | Icon set |

### Backend
| Tech | Purpose |
|------|---------|
| **Node.js + Express** | REST API server |
| **Google Gemini 2.5 Flash** | AI model (via `@google/genai`) |
| **JWT + bcryptjs** | Authentication |
| **tsx** | TypeScript dev runner |
| **esbuild** | Production bundler |

### Database & Deployment
| Tech | Purpose |
|------|---------|
| **Supabase (PostgreSQL)** | Primary database + Auth |
| **In-memory fallback** | Local dev without Supabase |
| **Docker** | Containerization |
| **Render.com** | Backend deployment |
| **Vercel** | Frontend/serverless deployment |

---

## 📂 Project Structure

```
neuralhire/
├── server.ts                    # Express server entry point
├── index.html                   # Vite HTML shell
├── vite.config.ts               # Vite build config
├── Dockerfile                   # Docker container
├── render.yaml                  # Render.com deployment
├── vercel.json                  # Vercel routing
│
├── server/                      # Backend source
│   ├── routes.ts                # All API endpoints
│   ├── gemini.ts                # Gemini AI integration
│   ├── db.ts                    # Database layer (Supabase + fallback)
│   └── db.json                  # Seed data
│
├── src/                         # Frontend React source
│   ├── App.tsx                  # Root component + landing page
│   ├── index.css                # Aurora Dark global styles
│   ├── types.ts                 # TypeScript interfaces
│   │
│   ├── components/
│   │   ├── BrandLogo.tsx        # Animated SVG neural network logo
│   │   ├── NetworkCanvas.tsx    # Aurora particle background canvas
│   │   ├── LoginPortal.tsx      # Auth modal (glassmorphism)
│   │   ├── MatchEngine.tsx      # AI candidate ranking UI
│   │   ├── TeamChemistry.tsx    # Team synergy analyzer
│   │   ├── TalentSpotlight.tsx  # Proactive talent alerts
│   │   ├── BIReport.tsx         # Executive analytics dashboard
│   │   ├── ChatWidget.tsx       # AI chat interface
│   │   └── AttachmentModal.tsx  # File upload modal
│   │
│   └── lib/
│       ├── ChatContext.tsx       # Global chat state (React Context)
│       └── supabaseClient.ts    # Supabase browser client
│
├── api/                         # Vercel serverless functions
│   ├── [...path].ts             # Catch-all proxy
│   ├── employees.js
│   ├── auth/register.js
│   └── match/analyze.js
│
└── docs/                        # README assets
    ├── hero_banner.png
    ├── features_grid.png
    ├── tech_stack.png
    └── workflow.png
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com/) API key
- A [Supabase](https://supabase.com/) project (or use local fallback)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/neuralhire.git
cd neuralhire
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=your_google_ai_studio_key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_jwt_secret_min_32_chars
```

> 💡 **No Supabase?** The app includes an in-memory fallback — just skip the Supabase keys and it still works locally.

### 3. Run Development Server

```bash
npm run dev
```

Open **http://localhost:3000** 🚀

**Demo login:** `demo@neuralhire.ai` / `123456`

### 4. Initialize Database (optional)

```
GET http://localhost:3000/api/initdb
```

This seeds the Supabase database with sample employees and projects.

---

## 🐳 Docker

```bash
docker build -t neuralhire .
docker run -p 3000:3000 --env-file .env neuralhire
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | — | Register a new user |
| `POST` | `/api/auth/login` | — | Login and get JWT token |
| `GET`  | `/api/employees` | — | List all talent profiles |
| `POST` | `/api/match/analyze` | ✅ | Extract project specs with Gemini AI |
| `POST` | `/api/match/evaluate` | ✅ | Rank candidates against specs |
| `POST` | `/api/chemistry/analyze` | ✅ | Team synergy prediction |
| `GET`  | `/api/chemistry/reports` | ✅ | Saved chemistry reports |
| `GET`  | `/api/spotlight/digest` | ✅ | Talent spotlight notifications |
| `POST` | `/api/spotlight/generate` | ✅ | Generate new AI spotlights |
| `POST` | `/api/gemini/chat` | ✅ | Conversational AI chat |
| `GET`  | `/api/metrics` | ✅ | Platform stats |
| `GET`  | `/api/health` | — | Server health check |

---

## 🎨 Design System

NeuralHire uses the **Aurora Dark** theme:

| Token | Color | Use |
|-------|-------|-----|
| `brand-royal` | `#7c3aed` | Primary violet — buttons, focus, active |
| `brand-green` | `#10b981` | Emerald — success, signals, accents |
| `brand-aurora` | `#a78bfa` | Lavender — skill tags, secondary text |
| `brand-pulse` | `#06ffa5` | Neon pulse — live indicators, node dots |
| `background` | `#060b18` | Deep navy — global background |
| `glass-card` | `rgba(13,20,40,0.85)` | Glassmorphism panels |

**Fonts:** `Outfit` (display) · `Inter` (body) · `JetBrains Mono` (code)

---

## 🗺️ Roadmap

- [ ] 🔗 GitHub profile integration for auto-skill detection
- [ ] 📧 Email digest for weekly talent spotlight summary
- [ ] 🌍 Multi-language job spec support
- [ ] 📱 Mobile-responsive workspace layout
- [ ] 🎤 Voice-to-spec input (Gemini multimodal)
- [ ] 🔔 Real-time collaboration with websockets

---

## 📜 License

This is a **personal project** — built for learning, portfolio, and experimentation.  
Feel free to fork, learn from, or remix it. Attribution appreciated. 🙏

---

<div align="center">

  **Built with 🧠 AI + ⚡ passion**

  [![Gemini AI](https://img.shields.io/badge/Gemini_2.5_Flash-AI_Core-7c3aed?style=flat-square&logo=google)](https://ai.google.dev/)
  [![Supabase](https://img.shields.io/badge/Supabase-Database-10b981?style=flat-square&logo=supabase)](https://supabase.com/)
  [![React](https://img.shields.io/badge/React_19-Frontend-a78bfa?style=flat-square&logo=react)](https://react.dev/)

  *NeuralHire — Personal Project · © 2026*

</div>#   A l - T a l e n t - R e s o u r c e - M a t c h i n g - P l a t f o r m - E x p e r t i s e - I n t r a n e t -  
 #   A l - T a l e n t - R e s o u r c e - M a t c h i n g - P l a t f o r m - E x p e r t i s e - I n t r a n e t -  
 