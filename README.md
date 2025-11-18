# Wisdom Snippet Library Service

A production-grade microservice for storing, organizing, and intelligently retrieving wisdom snippets (quotes, teachings, insights) with contextual recommendations, usage analytics, and extensible architecture.

## Features

### Core Capabilities
- **Snippet Management**: Rich metadata (source, themes, tones, length, status, versioning)
- **Collections**: Curated groups of related snippets (ordered or unordered)
- **Normalized Tags**: Hierarchical tag system with categories (theme, tone, occasion, audience)
- **Usage Scenarios**: Define contexts for contextual retrieval
- **Smart Retrieval**: Weighted scoring algorithm with theme/tone matching
- **Usage Analytics**: Track retrievals, reactions, and effectiveness
- **Version History**: Full audit trail of snippet changes
- **User Favorites**: Personal snippet collections

### APIs
- **RESTful API**: Complete CRUD for all entities
- **Retrieval API**: `GET /api/snippets/random` with intelligent scoring
- **Search API**: Full-text search with multi-dimensional filters
- **Collections API**: Manage curated snippet groups
- **Analytics API**: Usage statistics and insights

### Infrastructure
- **Validation**: Zod schemas for all inputs
- **Error Handling**: Centralized error handling with consistent responses
- **Logging**: Structured JSON logging with Pino
- **Metrics**: Built-in metrics collection
- **Events**: Domain event system for extensibility
- **Adapters**: Pluggable interfaces for notifications, caching, analytics
- **CLI Tools**: Maintenance commands for exports, analytics, cleanup

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **Validation**: Zod
- **Logging**: Pino
- **Testing**: Jest
- **Styling**: Tailwind CSS
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose

### Installation

```bash
# Clone repository
git clone <repository-url>
cd wisdom-snippet-library-service

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start services (PostgreSQL + Redis)
npm run docker:up
```

### Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:push

# Seed with rich example data
npm run db:seed
```

### Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Run with Docker

```bash
# Build and start all services
docker-compose up --build

# The app will be available at http://localhost:3000
```

## Domain Model

### Core Entities

**WisdomSnippet** - Short pieces of wisdom
- Text content, source, themes, tones
- Status (active, archived, draft, under_review)
- Usage and view counts
- Versioning support

**SnippetCollection** - Curated groups of snippets
- Public/private visibility
- Ordered or unordered
- Community-scoped or global

**SnippetTag** - Normalized hierarchical tags
- Categories: theme, tone, occasion, audience, language
- Parent/child relationships
- Usage counts

**UsageScenario** - Contexts for snippet delivery
- Unique key (e.g., "post-ritual-dm")
- Context hints for matching
- Usage statistics

**SnippetUsageLog** - Tracks every retrieval
- When, where, how snippets are used
- User reactions (helpful, not_helpful, favorite, skip)

**SnippetVersion** - Version history
- Full audit trail of changes
- Who changed what and why

**UserFavorite** - User-specific favorites
- Personal notes
- Quick access to preferred snippets

### Relationships

```
WisdomSnippet
  ├── Many Tags (via SnippetTagRelation)
  ├── Many Scenarios (via ScenarioSnippetMapping with weights)
  ├── Many Collections (via CollectionItem)
  ├── Many Versions
  ├── Many UsageLogs
  └── Many UserFavorites

SnippetTag
  ├── ParentTag (self-referential)
  └── Many ChildTags

UsageScenario
  ├── Many Snippets (via mappings)
  └── Many UsageLogs
```

## API Reference

See [docs/API.md](./docs/API.md) for complete API documentation.

### Key Endpoints

```http
# Retrieval
GET    /api/snippets/random?scenarioKey=post-ritual-dm&theme=mindfulness
GET    /api/snippets/search?q=wisdom&limit=20

# CRUD
GET    /api/snippets
POST   /api/snippets
GET    /api/snippets/:id
PUT    /api/snippets/:id
DELETE /api/snippets/:id

# Collections
GET    /api/collections
POST   /api/collections
GET    /api/collections/:id/random
POST   /api/collections/:id/snippets

# Analytics
GET    /api/analytics/snippets/:id?days=30
GET    /api/metrics

# System
GET    /api/health
```

## CLI Tools

```bash
# Export snippets to JSON
npm run cli export:snippets -- -o export.json

# Analyze usage statistics
npm run cli analyze:usage -- -d 30

# Show database stats
npm run cli stats

# Cleanup orphaned records
npm run cli cleanup:orphans --dry-run
```

## Development

### Available Scripts

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Lint code
npm run typecheck        # Type check
npm run format           # Format code with Prettier
npm run test             # Run tests
npm run test:coverage    # Run tests with coverage
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:logs      # View Docker logs
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Create and run migrations
npm run db:seed          # Seed database
npm run db:reset         # Reset and reseed database
npm run db:studio        # Open Prisma Studio
npm run cli              # Run CLI tool
```

### Project Structure

```
wisdom-snippet-library-service/
├── docs/                          # Documentation
│   ├── PHASE3_OVERVIEW.md        # Phase 3 expansion plan
│   ├── ARCHITECTURE.md           # System architecture
│   └── API.md                    # Complete API reference
├── prisma/
│   ├── schema.prisma             # Database schema
│   ├── seed.ts                   # Legacy seed
│   └── seed-phase3.ts            # Rich seed data
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API routes
│   │   │   ├── snippets/
│   │   │   ├── collections/
│   │   │   ├── scenarios/
│   │   │   ├── mappings/
│   │   │   ├── analytics/
│   │   │   ├── health/
│   │   │   └── metrics/
│   │   ├── snippets/             # UI pages
│   │   ├── scenarios/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── cli/                      # CLI tools
│   │   └── index.ts
│   ├── lib/                      # Core libraries
│   │   ├── adapters/             # Extension points
│   │   │   ├── implementations/
│   │   │   ├── index.ts
│   │   │   └── registry.ts
│   │   ├── services/             # Business logic
│   │   │   └── collection-service.ts
│   │   ├── __tests__/            # Tests
│   │   ├── errors.ts             # Error handling
│   │   ├── events.ts             # Domain events
│   │   ├── logger.ts             # Logging
│   │   ├── metrics.ts            # Metrics collection
│   │   ├── prisma.ts             # Database client
│   │   ├── scoring.ts            # Retrieval algorithm
│   │   ├── utils.ts              # Utilities
│   │   └── validation.ts         # Zod schemas
│   └── types/
│       └── index.ts              # Type definitions
├── docker-compose.yml            # Docker services
├── Dockerfile                    # App container
├── .env.example                  # Environment template
└── package.json                  # Dependencies
```

## Scoring Algorithm

The retrieval API uses intelligent weighted scoring:

1. **Base Score**: All snippets start at 1.0
2. **Scenario Weight**: Multiply by mapping weight (or 0.1 if not mapped)
3. **Theme Match**: 2.0x boost if matches, 0.5x if doesn't
4. **Tone Match**: 2.0x boost if matches, 0.5x if doesn't
5. **Weighted Random**: Select based on final scores

Example: Snippet with scenario weight 3.0 + matching theme + matching tone = 12.0x more likely to be selected.

## Extension Points

### Event Handlers

```typescript
import { adapters } from '@/lib/adapters/registry'
import { EventNames } from '@/lib/events'

adapters.eventBus.subscribe(EventNames.SNIPPET_RETRIEVED, async (event) => {
  // Custom logic when snippet is retrieved
  console.log(`Snippet ${event.data.snippetId} was retrieved`)
})
```

### Custom Adapters

```typescript
// Production: Use Redis
import { RedisCacheAdapter } from './custom-adapters'
adapters.setCache(new RedisCacheAdapter(process.env.REDIS_URL))

// Production: Real notifications
import { OneSignalAdapter } from './custom-adapters'
adapters.setNotification(new OneSignalAdapter(process.env.KEY))
```

## Integration Patterns

### Pattern 1: Post-Action Notifications

```typescript
// After user completes meditation
const snippet = await fetch(
  '/api/snippets/random?scenarioKey=post-ritual-dm&theme=mindfulness&lengthCategory=short'
)
const data = await snippet.json()
await sendPushNotification(userId, { body: data.text })
```

### Pattern 2: Daily Reminders

```typescript
// Cron job for daily wisdom
const snippet = await fetch(
  `/api/snippets/random?scenarioKey=daily-reminder&communityId=${communityId}`
)
await scheduleMessage(communityId, snippet.text)
```

### Pattern 3: Collection-Based Delivery

```typescript
// Get snippet from curated collection
const snippet = await fetch(`/api/collections/${collectionId}/random`)
```

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

Test coverage includes:
- Unit tests for scoring logic
- Utility function tests
- API integration tests (planned)
- Service layer tests (planned)

## Production Deployment

### Environment Variables

```bash
DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public"
REDIS_URL="redis://host:6379"
NODE_ENV="production"
PORT=3000
LOG_LEVEL="info"
```

### Build & Deploy

```bash
npm run build
npm start
```

### Docker Deployment

```bash
docker-compose up --build
```

### Database Migrations

```bash
npx prisma migrate deploy
npm run db:seed
```

## Monitoring

- **Health Check**: `GET /api/health`
- **Metrics**: `GET /api/metrics`
- **Logs**: Structured JSON via Pino
- **Analytics**: Usage statistics per snippet/scenario

## Security

- Input validation with Zod
- SQL injection protection (Prisma)
- Error message sanitization
- Rate limiting (planned)
- API authentication (planned)

## Documentation

- [Architecture](./docs/ARCHITECTURE.md) - System design and data flow
- [API Reference](./docs/API.md) - Complete endpoint documentation
- [Phase 3 Overview](./docs/PHASE3_OVERVIEW.md) - Expansion roadmap

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run `npm run typecheck` and `npm run format`
5. Submit pull request

## Use Cases

1. **Community Wellness Apps**: Contextual wisdom after rituals/practices
2. **Learning Platforms**: Relevant quotes for course content
3. **Content Generators**: Newsletter inspiration
4. **Chatbots**: Thoughtful responses
5. **Mobile Apps**: Daily push notifications
6. **Meditation Apps**: Session completion messages
7. **Journaling Apps**: Writing prompts

## Future Enhancements

- AI-powered categorization and recommendations
- Semantic search with embeddings
- Multi-language support
- A/B testing framework
- GraphQL API
- Real-time WebSocket subscriptions
- Advanced analytics dashboard
- Content moderation workflows
- API rate limiting & quotas
- Collaboration features (comments, voting)

## License

MIT License - see LICENSE file

## Support

- Issues: https://github.com/your-org/wisdom-snippet-library-service/issues
- Documentation: https://docs.your-domain.com
- Email: support@your-domain.com
