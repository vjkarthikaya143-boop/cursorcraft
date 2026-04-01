# CursorCraft 🚀

Real-time multi-user cursor collaboration platform built with modern web technologies.

## ✨ Features

- **Real-time Collaboration**: Multiple users can edit documents simultaneously with live cursor tracking
- **Multi-cursor Support**: See other users' cursors and selections in real-time
- **Presence Awareness**: Know who's online and actively editing
- **Comments & Discussions**: Add inline comments with threaded discussions
- **Version Control**: Track all changes with edit history and versioning
- **Role-based Access**: Admin, Editor, Contributor, and Viewer roles
- **Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- **TypeScript**: Full type safety across frontend and backend
- **REST API**: Comprehensive API with OpenAPI documentation
- **WebSocket**: Real-time communication for instant updates

## 🏗️ Architecture

### Technology Stack

**Backend:**
- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe development
- **Prisma** - Modern database toolkit
- **PostgreSQL** - Primary database
- **Redis** - Caching and session store
- **Socket.IO** - Real-time WebSocket communication
- **JWT** - Authentication and authorization
- **Yjs** - CRDT for conflict-free collaboration

**Frontend:**
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe React development
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Socket.IO Client** - Real-time communication
- **React Query** - Data fetching and state management
- **React Hook Form** - Form handling with validation

**Infrastructure:**
- **Docker** - Containerization
- **GitHub Actions** - CI/CD pipeline
- **PostgreSQL** - Primary database
- **Redis** - In-memory data store

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/cursorcraft.git
   cd cursorcraft
   ```

2. **Environment Setup**
   ```bash
   # Backend environment
   cp packages/backend/.env.example packages/backend/.env
   
   # Frontend environment
   cp packages/frontend/.env.local.example packages/frontend/.env.local
   ```

3. **Start with Docker Compose**
   ```bash
   npm run docker:dev
   ```
   
   This will start:
   - Backend API: http://localhost:3001
   - Frontend App: http://localhost:3000
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

4. **Database Setup**
   ```bash
   # Generate Prisma client
   cd packages/backend
   npm run prisma:generate
   
   # Run database migrations
   npm run prisma:migrate
   
   # Seed sample data
   npm run prisma:seed
   ```

5. **Manual Development (Optional)**
   ```bash
   # Install dependencies
   npm run setup
   
   # Start backend (terminal 1)
   npm run dev:backend
   
   # Start frontend (terminal 2)
   npm run dev:frontend
   ```

## 📁 Project Structure

```
cursorcraft/
├── packages/
│   ├── backend/                 # NestJS API server
│   │   ├── src/
│   │   │   ├── auth/          # Authentication & authorization
│   │   │   ├── collaboration/  # Real-time collaboration features
│   │   │   ├── documents/      # Document management
│   │   │   ├── users/          # User management
│   │   │   ├── websocket/      # WebSocket handlers
│   │   │   └── prisma/        # Database schema & migrations
│   │   ├── test/              # Backend tests
│   │   └── Dockerfile
│   └── frontend/               # Next.js client application
│       ├── src/
│       │   ├── app/            # Next.js App Router pages
│       │   ├── components/      # React components
│       │   ├── contexts/       # React contexts
│       │   ├── hooks/          # Custom React hooks
│       │   ├── lib/            # Utility functions
│       │   ├── store/          # State management
│       │   └── types/          # TypeScript type definitions
│       ├── public/             # Static assets
│       └── Dockerfile
├── .github/workflows/           # CI/CD pipelines
├── docker-compose.yml          # Development environment
└── README.md
```

## 🔌 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Document Endpoints

- `GET /api/documents` - List user documents
- `GET /api/documents/:id` - Get document details
- `POST /api/documents` - Create new document
- `PUT /api/documents/:id` - Update document
- `DELETE /api/documents/:id` - Delete document
- `GET /api/documents/:id/edits` - Get edit history

### Collaboration Endpoints

- `GET /api/documents/:id/presence` - Get active users
- `PUT /api/documents/:id/presence` - Update presence
- `GET /api/documents/:id/cursors` - Get cursors
- `POST /api/documents/:id/cursors` - Update cursor
- `GET /api/documents/:id/comments` - Get comments
- `POST /api/documents/:id/comments` - Add comment
- `PUT /api/documents/:id/comments/:commentId/resolve` - Resolve comment

### WebSocket Events

- `join-document` - Join a document session
- `leave-document` - Leave a document session
- `cursor-update` - Update cursor position
- `content-edit` - Apply content changes
- `presence-update` - Update user presence
- `comment-add` - Add new comment
- `comment-resolve` - Resolve comment

Visit `http://localhost:3001/api/docs` for interactive API documentation.

## 🧪 Development

### Environment Variables

**Backend (.env):**
```env
DATABASE_URL="postgresql://cursorcraft:cursorcraft@localhost:5432/cursorcraft"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### Database Management

```bash
# Generate Prisma client
npm run prisma:generate

# Create new migration
npm run prisma:migrate

# Reset database
npm run prisma:migrate:reset

# View database
npm run prisma:studio

# Seed data
npm run prisma:seed
```

### Testing

```bash
# Backend tests
npm run test:backend

# Frontend tests
npm run test:frontend

# All tests
npm test

# Test with coverage
npm run test:coverage
```

### Code Quality

```bash
# Lint all code
npm run lint

# Format code
npm run format

# Type checking
npm run type-check
```

## 🐳 Docker

### Development Environment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Build

```bash
# Build backend
docker build -t cursorcraft-backend ./packages/backend

# Build frontend
docker build -t cursorcraft-frontend ./packages/frontend
```

## 🚀 Deployment

### Environment Setup

1. **Production Database**
   - Set up PostgreSQL instance
   - Configure connection string
   - Run migrations: `npm run prisma:migrate deploy`

2. **Redis Cache**
   - Set up Redis instance
   - Configure connection string

3. **Environment Variables**
   - Set all required environment variables
   - Use strong JWT secrets
   - Configure CORS for your domain

### Deployment Options

**Option 1: Docker Compose**
```bash
# Update docker-compose.yml for production
docker-compose -f docker-compose.prod.yml up -d
```

**Option 2: Cloud Services**
- **Backend**: Deploy to Vercel, Railway, or AWS ECS
- **Frontend**: Deploy to Vercel, Netlify, or AWS S3 + CloudFront
- **Database**: Use managed PostgreSQL (AWS RDS, Railway)
- **Cache**: Use managed Redis (AWS ElastiCache, Upstash)

**Option 3: Kubernetes**
```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation
- Use TypeScript strictly
- Follow Git commit conventions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **NestJS** - Excellent Node.js framework
- **Next.js** - Amazing React framework
- **Prisma** - Modern database toolkit
- **Tailwind CSS** - Utility-first CSS framework
- **Socket.IO** - Real-time communication library
- **Yjs** - CRDT implementation for collaboration

## 📞 Support

- **Documentation**: [Full documentation](https://docs.cursorcraft.dev)
- **Issues**: [GitHub Issues](https://github.com/your-username/cursorcraft/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/cursorcraft/discussions)

---

**Built with ❤️ by the CursorCraft team**
