# Architecture

## Overview

The Wisdom Snippet Library Service is built as a Next.js fullstack application with a clean layered architecture that separates concerns and enables extensibility.

## System Design

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  (Web UI, External Services, API Consumers)                  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                      API Layer (Next.js)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Snippets   │  │ Collections  │  │  Analytics   │      │
│  │   /api/...   │  │   /api/...   │  │   /api/...   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
├────────────────────────────▼─────────────────────────────────┤
│                     Service Layer                            │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │ Collection       │  │  Scoring &       │                 │
│  │ Service          │  │  Retrieval       │                 │
│  └────────┬─────────┘  └──────────────────┘                 │
│           │                                                  │
├───────────▼──────────────────────────────────────────────────┤
│                Domain Layer & Event System                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Events     │  │   Scoring    │  │  Validation  │      │
│  │              │  │   Logic      │  │  (Zod)       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────────┐
│                  Adapter Layer (Extension Points)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Notification │  │    Cache     │  │  Analytics   │      │
│  │   Adapter    │  │   Adapter    │  │   Adapter    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────────┐
│              Data Layer (Prisma + PostgreSQL)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  WisdomSnip  │  │ Collections  │  │  UsageLogs   │      │
│  │  + Tags      │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────────────────────────────────────────┘
```

## Layers

### 1. API Layer (`src/app/api/`)

**Responsibilities:**
- HTTP request handling
- Request validation (using Zod schemas)
- Error handling and response formatting
- Route parameter extraction

**Key Patterns:**
- Uses Next.js App Router API routes
- Centralizes error handling with `withErrorHandler` wrapper
- Validates all inputs before passing to service layer
- Returns consistent JSON responses

**Example:**
```typescript
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json()
  const validated = createCollectionSchema.parse(body)
  const collection = await collectionService.createCollection(validated)
  return NextResponse.json(collection, { status: 201 })
}, '/api/collections')
```

### 2. Service Layer (`src/lib/services/`)

**Responsibilities:**
- Business logic orchestration
- Transaction management
- Event publishing
- Cross-entity operations

**Key Services:**
- `CollectionService`: Manages snippet collections
- (Future) `TagService`, `AnalyticsService`, etc.

**Design Principles:**
- Services are stateless
- Each service has a clear bounded context
- Services publish domain events
- Services use Prisma for data access

### 3. Domain Layer (`src/lib/`)

**Responsibilities:**
- Core business logic
- Domain events
- Scoring algorithms
- Validation schemas

**Key Modules:**
- `scoring.ts`: Weighted snippet selection algorithm
- `events.ts`: Domain event definitions
- `validation.ts`: Zod schemas for all entities
- `utils.ts`: Helper functions

### 4. Adapter Layer (`src/lib/adapters/`)

**Responsibilities:**
- External integrations
- Pluggable implementations
- Infrastructure concerns

**Key Adapters:**
- `INotificationAdapter`: Send notifications
- `ICacheAdapter`: Caching layer
- `IAnalyticsAdapter`: Metrics tracking
- `IEventBus`: Event publishing/subscription

**Implementation Strategy:**
- Interfaces define contracts
- Default implementations for development
- Easy to swap for production services
- Registry pattern for configuration

### 5. Data Layer (Prisma)

**Responsibilities:**
- Database schema definition
- Type-safe queries
- Migrations
- Relationships

**Key Models:**
- Core: `WisdomSnippet`, `UsageScenario`, `ScenarioSnippetMapping`
- Extended: `SnippetCollection`, `SnippetTag`, `SnippetUsageLog`, `SnippetVersion`, `UserFavorite`

## Data Flow

### Example: Retrieve Random Snippet

```
1. HTTP GET /api/snippets/random?scenarioKey=post-ritual-dm&theme=mindfulness
   ↓
2. API Route validates query parameters (Zod)
   ↓
3. Fetch all snippets matching filters (Prisma)
   ↓
4. If scenarioKey provided, fetch scenario mappings
   ↓
5. Score each snippet (scoring.ts)
   - Apply scenario weight
   - Apply theme/tone multipliers
   ↓
6. Select snippet using weighted random (scoring.ts)
   ↓
7. Log usage (UsageLog)
   ↓
8. Publish SnippetRetrievedEvent (EventBus)
   ↓
9. Transform to API response format
   ↓
10. Return JSON response
```

## Extension Points

### 1. Event Handlers

Subscribe to domain events to extend functionality:

```typescript
adapters.eventBus.subscribe(EventNames.SNIPPET_RETRIEVED, async (event) => {
  // Custom logic: send notification, track analytics, etc.
  await adapters.notification.sendNotification({
    title: 'Wisdom Delivered',
    body: event.data.snippetText,
  })
})
```

### 2. Custom Adapters

Swap implementations for different environments:

```typescript
// Production: Use Redis for caching
import { RedisCacheAdapter } from './adapters/redis-cache'
adapters.setCache(new RedisCacheAdapter(process.env.REDIS_URL))

// Production: Use real notification service
import { OneSignalAdapter } from './adapters/onesignal'
adapters.setNotification(new OneSignalAdapter(process.env.ONESIGNAL_KEY))
```

### 3. Scoring Algorithm

Customize scoring weights:

```typescript
// In scoring.ts
export const SCORING_CONFIG = {
  scenarioMappedMultiplier: 1.0, // Use mapping weight as-is
  scenarioNotMappedMultiplier: 0.1, // Heavy penalty
  themeMatchMultiplier: 2.0,
  themeMismatchMultiplier: 0.5,
  toneMatchMultiplier: 2.0,
  toneMismatchMultiplier: 0.5,
}
```

## Scalability Considerations

### Current Architecture (MVP)
- Single Next.js instance
- Direct PostgreSQL connection
- In-memory event bus
- In-memory cache

### Production Scaling Path

1. **Database:**
   - Read replicas for queries
   - Connection pooling (PgBouncer)
   - Indexes on hot paths

2. **Caching:**
   - Redis for shared cache
   - Cache frequently-accessed snippets
   - Cache scenario mappings

3. **Event Bus:**
   - Redis Pub/Sub or RabbitMQ
   - Enables multi-instance deployments
   - Webhook delivery for external consumers

4. **API:**
   - Multiple Next.js instances behind load balancer
   - Rate limiting per client
   - API key authentication

5. **Background Jobs:**
   - Separate worker processes for analytics aggregation
   - Async processing of usage logs
   - Scheduled cleanup tasks

## Testing Strategy

### Unit Tests
- Scoring logic (`scoring.test.ts`)
- Utility functions (`utils.test.ts`)
- Validation schemas

### Integration Tests
- API endpoints end-to-end
- Service layer with real database
- Event publishing/subscription

### Performance Tests
- Retrieval API under load
- Scoring algorithm benchmarks
- Database query optimization

## Security

### Current Measures
- Input validation (Zod)
- SQL injection protection (Prisma)
- Error message sanitization

### Future Enhancements
- API key authentication
- Rate limiting
- Role-based access control (RBAC)
- Audit logging
- Content moderation

## Monitoring

### Metrics
- API request counts and latencies
- Snippet retrieval frequency
- Database query performance
- Cache hit rates

### Logging
- Structured JSON logs (Pino)
- Contextual information
- Error stack traces
- Audit trail for mutations

### Alerting
- Error rate thresholds
- Response time degradation
- Database connection issues
- Disk space utilization
