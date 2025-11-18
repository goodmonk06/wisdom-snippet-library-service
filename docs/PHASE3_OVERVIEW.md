# Phase 3 Overview: Wisdom Snippet Library Service

## Purpose Statement

The Wisdom Snippet Library Service is a specialized microservice designed to store, organize, and intelligently retrieve short-form wisdom content (quotes, teachings, insights) for use across an AI-driven community ecosystem. It solves the problem of contextual content delivery by providing a sophisticated scoring and retrieval system that selects the most appropriate wisdom based on usage scenarios, themes, tones, and learned preferences.

This service acts as a **content intelligence layer** that other services (notification systems, content generators, chatbots, community platforms) can leverage to deliver personalized, meaningful wisdom at the right moment. Unlike simple quote databases, this service understands context, tracks usage, supports versioning, and provides analytics—making it a production-grade building block for any platform that needs to deliver thoughtful, relevant content to users.

## Current Features (Pre-Phase 3)

### Core Entities
- **WisdomSnippet**: Stores wisdom with metadata (themes, tones, source, length)
- **UsageScenario**: Defines contexts where snippets are used (e.g., post-ritual DM, daily reminder)
- **ScenarioSnippetMapping**: Links snippets to scenarios with configurable weights

### APIs
- **Retrieval APIs**: `GET /api/snippets/random` with weighted scoring, `GET /api/snippets/search`
- **CRUD APIs**: Full create/read/update/delete for snippets, scenarios, and mappings
- **Health Check**: `GET /api/health` for monitoring

### Features
- Weighted scoring algorithm for intelligent snippet selection
- Theme and tone tag filtering
- Community-scoped snippets (global and community-specific)
- Length categorization (short/medium/long)
- Seed data with example content
- Web UI for browsing snippets and scenarios

### Infrastructure
- Next.js 14 fullstack with TypeScript
- PostgreSQL + Prisma ORM
- Docker Compose setup
- Basic test suite with Jest
- Logging with Pino
- Metrics collection system

## Current Limitations

1. **No usage tracking**: Cannot learn which snippets work best over time
2. **No collections**: Cannot group related snippets for themed content delivery
3. **No versioning**: Cannot track changes to snippets or rollback
4. **No user preferences**: Cannot personalize based on individual user feedback
5. **No tag normalization**: Tags are free-form strings without structure
6. **Limited extensibility**: No clear plugin/adapter system for integrations
7. **No analytics dashboard**: Cannot visualize usage patterns or effectiveness
8. **No batch operations**: Cannot efficiently import/export large datasets
9. **No caching**: Every request hits the database
10. **No rate limiting**: No protection against abuse

## Phase 3 Plan

### 1. Domain Deepening (New Entities & Relationships)

#### New Core Entities
- **SnippetCollection**: Curated groupings of related snippets
  - Support for ordered/unordered collections
  - Public/private visibility
  - Community or global scope
  - Metadata: name, description, tags, created by

- **SnippetTag**: Normalized tag system
  - Hierarchical tags (parent/child relationships)
  - Tag categories (theme, tone, occasion, audience)
  - Usage counts and popularity metrics
  - Synonyms and related tags

- **SnippetUsageLog**: Track every snippet retrieval
  - Which snippet was shown
  - In what scenario/context
  - User/community context
  - Timestamp and session info
  - User reactions (if provided via feedback API)

- **SnippetVersion**: Version history for snippets
  - Track all changes to snippet text and metadata
  - Who changed it and when
  - Reason for change
  - Ability to rollback or compare versions

- **UserPreference**: User-specific preferences
  - Preferred themes/tones
  - Snippets marked as favorites
  - Snippets hidden/dismissed
  - Frequency preferences (daily, weekly, etc.)

#### Enhanced Relationships
- Collections contain many snippets (many-to-many)
- Snippets have many versions (one-to-many)
- Tags can have parent tags (self-referential)
- Usage logs reference snippets, scenarios, and users
- Preferences reference users and snippets

### 2. Multiple Vertical Slices

Will implement 3 major new flows:

#### A) Collections Management
- Create/update/delete collections
- Add/remove snippets from collections
- Retrieve collection by ID with all snippets
- List collections with filtering
- GET /api/collections/random to get a snippet from a collection

#### B) Usage Analytics & Insights
- Track snippet usage in real-time
- API to retrieve usage statistics
- Popular snippets by scenario
- Effectiveness tracking (if feedback enabled)
- GET /api/analytics/snippets/:id/stats
- GET /api/analytics/scenarios/:key/performance

#### C) Tag Management & Discovery
- CRUD for normalized tags
- Auto-suggest tags based on content
- Discover related snippets by tag
- Browse tag hierarchy
- Tag cloud/popularity visualizations

### 3. Extensibility & Integration Points

#### Adapter Interfaces
- **INotificationAdapter**: Send notifications when snippets are used
- **IAnalyticsAdapter**: Push metrics to external analytics platforms
- **ICacheAdapter**: Pluggable caching (Redis, in-memory, etc.)
- **ISearchAdapter**: Enhanced search (Elasticsearch, Algolia, etc.)

#### Event System
- Domain events for key actions:
  - `SnippetCreatedEvent`
  - `SnippetRetrievedEvent`
  - `CollectionPublishedEvent`
  - `ScenarioUsedEvent`
- Event handlers can be registered by external systems
- Webhook support for event delivery

#### Plugin Registry
- Simple in-memory registry for adapters
- Configuration via environment variables
- Easy to swap implementations

### 4. Enhanced DX & CLI Tools

#### CLI Commands
- `npm run cli seed:tags` - Populate tag hierarchy
- `npm run cli migrate:collections` - Batch create collections
- `npm run cli export:snippets` - Export to JSON/CSV
- `npm run cli import:snippets` - Import from JSON/CSV
- `npm run cli analyze:usage` - Generate usage reports
- `npm run cli cleanup:orphans` - Remove unused data

### 5. Quality Improvements

#### Validation
- Complete Zod schemas for all new entities
- Input sanitization for user-generated content
- Rate limiting middleware

#### Error Handling
- Centralized error handler (already implemented)
- Proper error codes for all scenarios
- Detailed error messages in development

#### Logging & Metrics
- Structured logging for all operations (already implemented)
- Metrics for all API endpoints (already implemented)
- Performance monitoring
- GET /api/metrics endpoint to view stats

### 6. Testing Expansion

#### New Test Coverage
- Integration tests for new vertical slices
- Test factories for all entities
- Scenario-based tests (e.g., "user journey through collection discovery")
- Performance tests for retrieval under load

#### Test Data
- Comprehensive fixtures for all entities
- Realistic multi-tenant scenarios
- Edge cases (empty collections, orphaned records, etc.)

### 7. Documentation

#### New Documentation
- **ARCHITECTURE.md**: System design, layers, data flow
- **API.md**: Complete API reference with examples
- **INTEGRATION_RECIPES.md**: How to integrate with other services
- **DOMAIN_NOTES.md**: Deep dive into domain model and business logic
- **DEPLOYMENT.md**: Production deployment guide
- Updated README with all new features

## Success Criteria

Phase 3 will be considered complete when:

1. ✅ 5+ new entities are implemented with full CRUD
2. ✅ 3+ complete vertical slices are working end-to-end
3. ✅ Extension points are clearly defined with at least 2 adapter interfaces
4. ✅ CLI has at least 5 useful commands
5. ✅ Test coverage includes integration tests for new features
6. ✅ Seed data demonstrates all new capabilities
7. ✅ Documentation is comprehensive and production-ready
8. ✅ The service can be used as a real building block in a larger ecosystem

## Future Phase 4+ Ideas

- **AI-powered features**: Auto-categorize snippets, suggest optimal retrieval times, generate snippets from long-form content
- **Personalization engine**: ML-based recommendation system
- **Multi-language support**: Translations and locale-specific content
- **Advanced search**: Semantic search, similarity matching
- **Collaboration features**: Comments, reviews, voting on snippets
- **A/B testing framework**: Test different snippets for the same scenario
- **Content moderation**: Flagging, approval workflows
- **API rate limiting & quotas**: Per-tenant usage limits
- **GraphQL API**: Alternative to REST for flexible queries
- **Real-time subscriptions**: WebSocket support for live updates
