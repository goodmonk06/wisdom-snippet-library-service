# Wisdom Snippet Library Service

A curated library service for storing and retrieving wisdom snippets (quotes, teachings, distilled insights) with contextual recommendations based on theme, tone, and usage scenarios.

## Features

- **Snippet Management**: Store wisdom snippets with metadata (source, themes, tones, length)
- **Usage Scenarios**: Define contexts where snippets are used (e.g., post-ritual DM, daily reminder)
- **Smart Retrieval**: Weighted scoring algorithm for contextual snippet selection
- **Search & Filter**: Full-text search and multi-dimensional filtering
- **REST API**: Complete CRUD operations for all entities
- **Web UI**: Browse snippets and scenarios through a clean interface

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Testing**: Jest

## Quick Start

### 1. Prerequisites

- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)

### 2. Installation

```bash
# Clone the repository
git clone <repository-url>
cd wisdom-snippet-library-service

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start PostgreSQL
npm run docker:up
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed with example data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Domain Model

### WisdomSnippet

Stores short pieces of wisdom with rich metadata.

```typescript
{
  id: string
  communityId?: string          // nullable for global snippets
  text: string                  // the wisdom text
  sourceType: 'teacher' | 'member' | 'external'
  sourceRef?: string            // reference to source
  themeTags: string[]           // ['mindfulness', 'growth', ...]
  toneTags: string[]            // ['encouraging', 'reflective', ...]
  lengthCategory: 'short' | 'medium' | 'long'
  createdAt: Date
  updatedAt: Date
}
```

### UsageScenario

Defines contexts where snippets are used.

```typescript
{
  id: string
  key: string                   // unique key (e.g., 'post-ritual-dm')
  name: string                  // display name
  descriptionMarkdown: string   // explanation of usage
  contextHints: object          // hints for matching (themes, tones, etc.)
  createdAt: Date
  updatedAt: Date
}
```

### ScenarioSnippetMapping

Links snippets to scenarios with weights for scoring.

```typescript
{
  id: string
  usageScenarioId: string
  snippetId: string
  weight: number                // higher = more likely to be selected
  createdAt: Date
}
```

## API Reference

### Retrieval APIs (Primary Use Case)

#### Get Random Snippet

```http
GET /api/snippets/random?scenarioKey=post-ritual-dm&theme=mindfulness&tone=encouraging
```

**Query Parameters:**
- `scenarioKey` - Filter by usage scenario (enables weighted selection)
- `theme` - Filter by theme tag
- `tone` - Filter by tone tag
- `communityId` - Filter by community
- `lengthCategory` - Filter by length (short|medium|long)
- `debug=true` - Include scoring information

**Example Response:**
```json
{
  "id": "abc123",
  "text": "The practice is not about perfection, but about showing up.",
  "sourceType": "teacher",
  "sourceRef": "Zen Master Thich Nhat Hanh",
  "themeTags": ["discipline", "growth", "mindfulness"],
  "toneTags": ["encouraging", "gentle"],
  "lengthCategory": "short",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### Search Snippets

```http
GET /api/snippets/search?q=mindfulness&theme=growth&limit=20
```

**Query Parameters:**
- `q` - Search query (required)
- `theme` - Filter by theme tag
- `tone` - Filter by tone tag
- `communityId` - Filter by community
- `lengthCategory` - Filter by length
- `limit` - Max results (default: 20)
- `offset` - Pagination offset

### CRUD APIs

#### Snippets

```http
GET    /api/snippets          # List all snippets
POST   /api/snippets          # Create snippet
GET    /api/snippets/:id      # Get snippet
PUT    /api/snippets/:id      # Update snippet
DELETE /api/snippets/:id      # Delete snippet
```

#### Scenarios

```http
GET    /api/scenarios         # List all scenarios
POST   /api/scenarios         # Create scenario
GET    /api/scenarios/:id     # Get scenario
PUT    /api/scenarios/:id     # Update scenario
DELETE /api/scenarios/:id     # Delete scenario
```

#### Mappings

```http
GET    /api/mappings          # List all mappings
POST   /api/mappings          # Create mapping
GET    /api/mappings/:id      # Get mapping
PUT    /api/mappings/:id      # Update mapping
DELETE /api/mappings/:id      # Delete mapping
```

## Scoring Logic

The retrieval API uses a weighted scoring algorithm to select the most appropriate snippet:

### Base Score
- Every snippet starts with a base score of `1.0`

### Scenario Mapping Weight
- If `scenarioKey` is provided:
  - Snippets **mapped** to that scenario: multiply by mapping's `weight` (e.g., 2.0x, 3.0x)
  - Snippets **not mapped**: multiply by `0.1` (heavily penalized)

### Theme Filter
- Theme **matches**: multiply by `2.0`
- Theme **doesn't match**: multiply by `0.5`

### Tone Filter
- Tone **matches**: multiply by `2.0`
- Tone **doesn't match**: multiply by `0.5`

### Example

Snippet with:
- Scenario mapping weight: `3.0`
- Matching theme: `2.0x`
- Matching tone: `2.0x`

**Final score**: `1.0 × 3.0 × 2.0 × 2.0 = 12.0`

This snippet would be 12x more likely to be selected than a base snippet.

## Integration Patterns

### Pattern 1: Post-Action Notifications

Send contextual wisdom after user completes an action.

```typescript
// After user completes a meditation session
const snippet = await fetch(
  '/api/snippets/random?scenarioKey=post-ritual-dm&theme=mindfulness&lengthCategory=short'
).then(r => r.json())

await sendNotification(userId, {
  title: "Well done!",
  body: snippet.text
})
```

### Pattern 2: Daily Reminders

Select daily wisdom for scheduled messages.

```typescript
// In daily cron job
const snippet = await fetch(
  '/api/snippets/random?scenarioKey=daily-reminder&communityId=' + communityId
).then(r => r.json())

await scheduleDailyMessage(communityId, snippet.text)
```

### Pattern 3: Content Generation

Use snippets as inspiration or quotes in generated content.

```typescript
// When generating newsletter
const snippet = await fetch(
  '/api/snippets/random?scenarioKey=content-generation&lengthCategory=medium&tone=inspiring'
).then(r => r.json())

const content = `
  As ${snippet.sourceRef} said:

  "${snippet.text}"

  This week, let's reflect on...
`
```

### Pattern 4: Contextual Help

Show relevant wisdom based on user's current context.

```typescript
// User viewing community guidelines
const snippet = await fetch(
  '/api/snippets/search?q=community&theme=connection&limit=1'
).then(r => r.json())

displayInspirationalQuote(snippet.data[0])
```

## Development

### Project Structure

```
wisdom-snippet-library-service/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── snippets/
│   │   │   ├── scenarios/
│   │   │   └── mappings/
│   │   ├── snippets/          # Snippets UI page
│   │   ├── scenarios/         # Scenarios UI page
│   │   └── layout.tsx
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client
│   │   ├── scoring.ts         # Scoring logic
│   │   └── utils.ts           # Utilities
│   └── types/
│       └── index.ts           # Type definitions
├── docker-compose.yml         # PostgreSQL setup
└── package.json
```

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

### Database Management

```bash
# Open Prisma Studio (DB GUI)
npm run db:studio

# Create a new migration
npm run db:migrate

# Reset database
npm run db:push
```

### Docker Commands

```bash
# Start PostgreSQL
npm run docker:up

# Stop PostgreSQL
npm run docker:down

# View logs
docker logs wisdom-library-db
```

## Production Deployment

### Environment Variables

```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"
NODE_ENV="production"
```

### Build & Deploy

```bash
# Build application
npm run build

# Start production server
npm start
```

### Database Migrations

```bash
# Generate Prisma client
npm run db:generate

# Apply migrations
npx prisma migrate deploy
```

## Example Use Cases

1. **Community Wellness Apps**: Send personalized wisdom after rituals, meditation, or practices
2. **Learning Platforms**: Display relevant quotes based on course content
3. **Content Management**: Generate newsletters with contextual wisdom
4. **Chatbots**: Provide thoughtful responses with curated insights
5. **Mobile Apps**: Daily push notifications with inspirational content

## API Design Principles

- **Stateless**: All requests are independent
- **RESTful**: Standard HTTP methods and status codes
- **Flexible Filtering**: Support multiple query parameters
- **Transparent Scoring**: Debug mode shows scoring breakdown
- **Type-Safe**: Full TypeScript support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details
