# Groq Backend - Production Ready

Express TypeScript backend with Drizzle ORM, optimized for production workloads.

## Features

- ✅ **Drizzle ORM** - Type-safe database queries with excellent performance
- ✅ **Production Ready** - Connection pooling, error handling, graceful shutdown
- ✅ **Security** - Helmet.js, CORS, rate limiting, input validation
- ✅ **Performance** - Compression, optimized queries, connection pooling
- ✅ **Monitoring** - Structured logging, health checks, error tracking
- ✅ **Scalable** - Handles large request volumes efficiently

## Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Push database schema:**
```bash
npm run db:push
```

4. **Start development server:**
```bash
npm run dev
```

## Database Setup

### Using Drizzle Migrations

```bash
# Generate migration files
npm run db:generate

# Push schema to database (development)
npm run db:push

# Run migrations (production)
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## Production Deployment

### Environment Variables

Set these in your production environment:

```env
NODE_ENV=production
PORT=5000
GROQ_API_KEY=your_production_key
DATABASE_URL=your_production_database_url
JWT_SECRET=strong_random_secret
FRONTEND_URL=https://yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Build and Start

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

### Production Optimizations

- **Connection Pooling**: Configured for 20 max connections
- **Compression**: Response compression enabled
- **Security Headers**: Helmet.js configured
- **Rate Limiting**: Protects against abuse
- **Graceful Shutdown**: Handles SIGTERM/SIGINT properly
- **Error Handling**: Comprehensive error boundaries

## API Documentation

See [API.md](./API.md) for complete API documentation with all endpoints, request/response formats, and examples.

## Architecture

```
backend/
├── src/
│   ├── db/              # Drizzle ORM setup
│   │   ├── schema/      # Database schemas
│   │   └── index.ts     # Database connection
│   ├── config/          # Configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── types/           # TypeScript types
│   └── utils/           # Utilities
├── drizzle/             # Migration files (generated)
└── dist/                # Compiled JavaScript
```

## Database Schema

- **users** - User accounts
- **conversations** - Chat conversations
- **messages** - Individual messages
- **api_usage** - API usage tracking

See `src/db/schema/` for detailed schema definitions.

## Monitoring

### Health Check

```bash
curl http://localhost:5000/api/health
```

### Logging

Structured logging with Pino:
- Development: Pretty printed logs
- Production: JSON logs for log aggregation

## Performance

- Connection pool: 20 connections
- Idle timeout: 20 seconds
- Connection timeout: 10 seconds
- Request body limit: 10MB
- Response compression: Enabled

## Security

- ✅ Helmet.js security headers
- ✅ CORS protection
- ✅ Rate limiting
- ✅ JWT authentication
- ✅ Input validation (Zod)
- ✅ SQL injection protection (Drizzle ORM)
- ✅ Password hashing (bcrypt)

## Troubleshooting

### Database Connection Issues

1. Verify `DATABASE_URL` is correct
2. Check SSL requirements (Neon requires SSL)
3. Ensure database is accessible from your network

### Rate Limiting

Check rate limit headers in responses:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`

### Migration Issues

```bash
# Reset migrations (development only)
npm run db:push --force
```

## License

MIT
