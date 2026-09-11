# 🚀 ArchiGen — AI System Design Generator

A production-ready platform that generates complete system architecture designs using AI. Input a product idea and get HLD, LLD, database schemas, APIs, diagrams, and scaling strategies.

---

## 📁 Project Structure

```
archigen/
├── backend/                  # Node.js + Express API
│   ├── ai-engine/            # OpenAI integration & architecture generator
│   ├── config/               # Database configuration
│   ├── controllers/          # Route handlers
│   ├── middleware/           # Auth, error handling
│   ├── models/               # MongoDB schemas (User, Project)
│   ├── routes/               # API routes
│   ├── services/             # Diagram builder service
│   └── server.js             # Express app entry
│
└── frontend/                 # React + Vite app
    └── src/
        ├── components/       # Reusable UI components
        │   ├── DiagramCanvas/    # React Flow diagram editor
        │   ├── RequirementForm/  # Architecture input form
        │   ├── ArchitecturePanel/ # HLD/LLD/API panel
        │   └── Navbar/
        ├── pages/            # Route pages
        │   ├── Landing/      # Public homepage
        │   ├── Login/        # Auth
        │   ├── Signup/       # Auth
        │   ├── Dashboard/    # Projects list + new generation
        │   └── Editor/       # Diagram editor
        ├── services/         # Axios API client
        ├── store/            # Zustand auth state
        └── App.jsx
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Flow |
| State | Zustand |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI | OpenAI GPT-4o (with mock fallback) |
| Security | Helmet, CORS, Rate Limiting |

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional — mock fallback included)

### 1. Clone & Setup Backend

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your values
```

**Backend `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/archigen
JWT_SECRET=your_super_secret_key_min_32_chars
OPENAI_API_KEY=sk-...   # Leave as placeholder for mock mode
```

```bash
# Start backend (development)
npm run dev

# Start backend (production)
npm start
```

### 2. Setup Frontend

```bash
cd frontend
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

Frontend runs at **http://localhost:5173**  
Backend runs at **http://localhost:5000**

---

## 🔐 API Endpoints

### Authentication
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/signup` | Create account | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Architecture
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/architecture/generate` | Generate architecture | ✅ |
| GET | `/api/architecture/:id` | Get architecture | ✅ |
| PUT | `/api/architecture/:id/diagram` | Update diagram | ✅ |

### Projects
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/projects` | List projects | ✅ |
| GET | `/api/projects/:id` | Get project | ✅ |
| PUT | `/api/projects/:id` | Update project | ✅ |
| DELETE | `/api/projects/:id` | Delete project | ✅ |

---

## 🤖 AI Architecture Flow

```
User Input → POST /api/architecture/generate
    → AI Engine (OpenAI GPT-4o or Mock)
    → Structured JSON (services, databases, APIs, connections)
    → Diagram Builder (converts to React Flow nodes/edges)
    → Saved to MongoDB
    → Returned to Frontend
    → React Flow renders interactive diagram
```

### AI Response Format
```json
{
  "title": "Uber Clone Architecture",
  "hld": "High level design description...",
  "lld": "Low level design description...",
  "services": [
    { "id": "auth-service", "name": "Auth Service", "type": "service", "technology": "Node.js" }
  ],
  "databases": [
    { "id": "user-db", "name": "User DB", "type": "database", "technology": "MongoDB" }
  ],
  "connections": [
    { "from": "auth-service", "to": "user-db", "protocol": "TCP" }
  ],
  "scaling": {
    "strategies": ["Horizontal scaling", "Redis caching"],
    "loadBalancing": "AWS ALB"
  }
}
```

---

## 🎨 Features

- **🔐 Authentication** — JWT-based auth with bcrypt password hashing
- **🤖 AI Generation** — GPT-4o powered architecture with mock fallback
- **📊 React Flow Diagrams** — Interactive, draggable, editable architecture diagrams
- **📝 HLD & LLD** — Complete High and Low Level Design documents
- **🗄️ Database Schemas** — Auto-generated schemas per service
- **🔌 API Design** — Full REST API structure with methods and descriptions
- **⚡ Scaling Strategies** — Load balancing, caching, sharding recommendations
- **🛡️ Security** — Rate limiting, CORS, Helmet, input validation
- **💾 Export** — Export architecture as JSON
- **✏️ Editable** — Add/remove/edit nodes and connections in the diagram

---

## 🚀 Deployment

### Backend (Railway / Render / AWS)
```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
OPENAI_API_KEY=sk-...
FRONTEND_URL=https://your-frontend.com
```

### Frontend (Vercel / Netlify)
```bash
VITE_API_URL=https://your-backend.com/api
```

---

## 👤 Author
- **Developer**: Kanha Sharma
- **GitHub**: [https://github.com/khana005/archmind](https://github.com/khana005/archmind)
- **Contact Email**: [kanhasharma@gmail.com](mailto:kanhasharma@gmail.com)

---

## 📄 License
MIT
  
 