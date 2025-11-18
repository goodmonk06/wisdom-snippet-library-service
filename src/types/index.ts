import { SourceType, LengthCategory } from '@prisma/client'

// API Request/Response types

export interface CreateSnippetRequest {
  communityId?: string | null
  text: string
  sourceType: SourceType
  sourceRef?: string | null
  themeTags: string[]
  toneTags: string[]
  lengthCategory: LengthCategory
}

export interface UpdateSnippetRequest {
  communityId?: string | null
  text?: string
  sourceType?: SourceType
  sourceRef?: string | null
  themeTags?: string[]
  toneTags?: string[]
  lengthCategory?: LengthCategory
}

export interface SnippetResponse {
  id: string
  communityId: string | null
  text: string
  sourceType: SourceType
  sourceRef: string | null
  themeTags: string[]
  toneTags: string[]
  lengthCategory: LengthCategory
  createdAt: string
  updatedAt: string
}

export interface CreateScenarioRequest {
  key: string
  name: string
  descriptionMarkdown: string
  contextHints?: Record<string, any>
}

export interface UpdateScenarioRequest {
  key?: string
  name?: string
  descriptionMarkdown?: string
  contextHints?: Record<string, any>
}

export interface ScenarioResponse {
  id: string
  key: string
  name: string
  descriptionMarkdown: string
  contextHints: Record<string, any>
  createdAt: string
  updatedAt: string
}

export interface CreateMappingRequest {
  usageScenarioId: string
  snippetId: string
  weight?: number
}

export interface MappingResponse {
  id: string
  usageScenarioId: string
  snippetId: string
  weight: number
  createdAt: string
}

// Retrieval API types
export interface RandomSnippetQuery {
  theme?: string
  tone?: string
  scenarioKey?: string
  communityId?: string
  lengthCategory?: LengthCategory
}

export interface SearchSnippetsQuery {
  q: string
  limit?: number
  offset?: number
  theme?: string
  tone?: string
  communityId?: string
}

// Error response
export interface ErrorResponse {
  error: string
  details?: any
}
