# API Reference

Complete API documentation for the Wisdom Snippet Library Service.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Currently, the API is open. In production, implement API key authentication.

## Response Format

All responses are JSON. Successful responses return data directly or wrapped in a standard envelope:

```json
{
  "data": [...],
  "total": 100,
  "limit": 20,
  "offset": 0
}
```

Error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {},
  "timestamp": "2025-01-01T00:00:00.000Z",
  "path": "/api/snippets"
}
```

---

## Snippets

### List Snippets

```http
GET /api/snippets
```

**Query Parameters:**
- `communityId` (string, optional): Filter by community
- `sourceType` (enum, optional): `teacher`, `member`, `external`, `ai_generated`
- `lengthCategory` (enum, optional): `short`, `medium`, `long`
- `limit` (number, optional, default: 100): Max results
- `offset` (number, optional, default: 0): Pagination offset

**Response:**
```json
{
  "data": [
    {
      "id": "clx123...",
      "text": "The practice is not about perfection...",
      "sourceType": "teacher",
      "sourceRef": "Zen Master",
      "themeTags": ["mindfulness", "growth"],
      "toneTags": ["encouraging"],
      "lengthCategory": "short",
      "status": "active",
      "usageCount": 42,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "total": 100,
  "limit": 100,
  "offset": 0
}
```

### Get Snippet

```http
GET /api/snippets/:id
```

### Create Snippet

```http
POST /api/snippets
```

**Request Body:**
```json
{
  "text": "Your wisdom text here",
  "sourceType": "teacher",
  "sourceRef": "Author Name (optional)",
  "communityId": "community-id (optional)",
  "themeTags": ["mindfulness", "growth"],
  "toneTags": ["encouraging"],
  "lengthCategory": "short"
}
```

**Validation:**
- `text`: Required, 1-5000 characters
- `sourceType`: Required, must be valid enum value
- `themeTags`: Array of strings
- `toneTags`: Array of strings
- `lengthCategory`: Auto-calculated if not provided

### Update Snippet

```http
PUT /api/snippets/:id
```

All fields optional. Only provided fields are updated.

### Delete Snippet

```http
DELETE /api/snippets/:id
```

---

## Snippet Retrieval

### Get Random Snippet

```http
GET /api/snippets/random
```

**Query Parameters:**
- `theme` (string, optional): Filter by theme tag
- `tone` (string, optional): Filter by tone tag
- `scenarioKey` (string, optional): Use scenario-based weighted selection
- `communityId` (string, optional): Filter by community
- `lengthCategory` (enum, optional): Filter by length
- `debug` (boolean, optional): Include scoring information

**Response:**
```json
{
  "id": "clx123...",
  "text": "The practice is not about perfection...",
  "sourceType": "teacher",
  "sourceRef": "Zen Master",
  "themeTags": ["mindfulness", "growth"],
  "toneTags": ["encouraging"],
  "lengthCategory": "short",
  "createdAt": "2025-01-01T00:00:00.000Z",
  "_debug": {
    "score": 12.0,
    "reason": "scenario-weight:3, theme-match:mindfulness, tone-match:encouraging",
    "totalCandidates": 25,
    "topScores": [...]
  }
}
```

### Search Snippets

```http
GET /api/snippets/search
```

**Query Parameters:**
- `q` (string, required): Search query
- `theme` (string, optional): Filter by theme
- `tone` (string, optional): Filter by tone
- `communityId` (string, optional): Filter by community
- `lengthCategory` (enum, optional): Filter by length
- `limit` (number, optional, default: 20): Max results
- `offset` (number, optional, default: 0): Pagination offset

---

## Collections

### List Collections

```http
GET /api/collections
```

**Query Parameters:**
- `communityId` (string, optional): Filter by community
- `isPublic` (boolean, optional): Filter by visibility
- `createdBy` (string, optional): Filter by creator
- `limit` (number, optional, default: 50): Max results
- `offset` (number, optional, default: 0): Pagination offset

**Response:**
```json
{
  "collections": [
    {
      "id": "clx456...",
      "name": "Morning Inspiration",
      "description": "Uplifting wisdom to start your day",
      "communityId": null,
      "isPublic": true,
      "isOrdered": false,
      "createdBy": "user-123",
      "metadata": { "theme": "morning" },
      "snippetCount": 15,
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "total": 5
}
```

### Get Collection

```http
GET /api/collections/:id
```

**Query Parameters:**
- `includeSnippets` (boolean, optional, default: true): Include full snippet data

**Response:**
```json
{
  "id": "clx456...",
  "name": "Morning Inspiration",
  "description": "...",
  "isPublic": true,
  "isOrdered": false,
  "metadata": {},
  "snippets": [
    {
      "id": "clx789...",
      "text": "...",
      "order": 1,
      "addedAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

### Create Collection

```http
POST /api/collections
```

**Request Body:**
```json
{
  "name": "My Collection",
  "description": "Optional description",
  "communityId": "optional-community-id",
  "isPublic": false,
  "isOrdered": false,
  "createdBy": "user-id",
  "metadata": { "custom": "fields" }
}
```

### Update Collection

```http
PUT /api/collections/:id
```

### Delete Collection

```http
DELETE /api/collections/:id
```

### Add Snippets to Collection

```http
POST /api/collections/:id/snippets
```

**Request Body:**
```json
{
  "snippetIds": ["clx1...", "clx2...", "clx3..."],
  "maintainOrder": true
}
```

### Remove Snippet from Collection

```http
DELETE /api/collections/:id/snippets
```

**Request Body:**
```json
{
  "snippetId": "clx123..."
}
```

### Get Random Snippet from Collection

```http
GET /api/collections/:id/random
```

Returns a random snippet from the collection.

---

## Scenarios

### List Scenarios

```http
GET /api/scenarios
```

### Get Scenario

```http
GET /api/scenarios/:id
```

Includes snippet mappings with weights.

### Create Scenario

```http
POST /api/scenarios
```

**Request Body:**
```json
{
  "key": "my-scenario",
  "name": "My Usage Scenario",
  "descriptionMarkdown": "Markdown description of when to use this",
  "contextHints": {
    "preferredThemes": ["mindfulness"],
    "preferredTones": ["encouraging"]
  }
}
```

**Validation:**
- `key`: Required, lowercase alphanumeric with hyphens, unique
- `name`: Required, max 200 characters
- `descriptionMarkdown`: Required

### Update Scenario

```http
PUT /api/scenarios/:id
```

### Delete Scenario

```http
DELETE /api/scenarios/:id
```

---

## Mappings

### List Mappings

```http
GET /api/mappings
```

**Query Parameters:**
- `scenarioId` (string, optional): Filter by scenario
- `snippetId` (string, optional): Filter by snippet

### Get Mapping

```http
GET /api/mappings/:id
```

### Create Mapping

```http
POST /api/mappings
```

**Request Body:**
```json
{
  "usageScenarioId": "clx123...",
  "snippetId": "clx456...",
  "weight": 2.5
}
```

**Validation:**
- `weight`: 0-100, default 1.0
- Unique constraint on (usageScenarioId, snippetId)

### Update Mapping

```http
PUT /api/mappings/:id
```

**Request Body:**
```json
{
  "weight": 3.0
}
```

### Delete Mapping

```http
DELETE /api/mappings/:id
```

---

## Analytics

### Get Snippet Statistics

```http
GET /api/analytics/snippets/:id
```

**Query Parameters:**
- `days` (number, optional, default: 30): Number of days to analyze

**Response:**
```json
{
  "snippet": {
    "id": "clx123...",
    "textPreview": "The practice is not...",
    "totalUsageCount": 142,
    "totalViewCount": 500,
    "createdAt": "2025-01-01T00:00:00.000Z"
  },
  "period": {
    "days": 30,
    "since": "2024-12-01T00:00:00.000Z"
  },
  "stats": {
    "retrievals": 85,
    "byScenario": [
      {
        "scenarioName": "Post-Ritual DM",
        "count": 42
      },
      {
        "scenarioName": "Daily Reminder",
        "count": 43
      }
    ],
    "reactions": [
      {
        "reaction": "helpful",
        "count": 65
      },
      {
        "reaction": "favorite",
        "count": 12
      }
    ]
  }
}
```

---

## System

### Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "service": "wisdom-snippet-library",
  "version": "0.1.0",
  "checks": {
    "database": "connected"
  }
}
```

### Metrics

```http
GET /api/metrics
```

Returns current system metrics (counters, histograms, gauges).

---

## Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Request validation failed |
| `NOT_FOUND` | Resource not found |
| `CONFLICT` | Resource already exists |
| `DATABASE_ERROR` | Database operation failed |
| `INTERNAL_ERROR` | Unexpected server error |
| `INVALID_REFERENCE` | Referenced resource doesn't exist |

---

## Rate Limiting

Currently no rate limiting. In production, implement per-client limits:
- 100 requests per minute for read operations
- 20 requests per minute for write operations

---

## Webhooks (Future)

Subscribe to events via webhooks:

```json
{
  "eventType": "snippet.retrieved",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "data": { ... }
}
```

Event types:
- `snippet.created`
- `snippet.retrieved`
- `collection.created`
- `scenario.used`
