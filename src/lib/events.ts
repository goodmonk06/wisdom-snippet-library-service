/**
 * Domain events for the wisdom snippet library
 */

export interface DomainEvent<T = any> {
  type: string
  timestamp: Date
  data: T
}

// Snippet events
export interface SnippetCreatedEvent extends DomainEvent {
  type: 'snippet.created'
  data: {
    snippetId: string
    communityId?: string
    sourceType: string
    createdBy?: string
  }
}

export interface SnippetUpdatedEvent extends DomainEvent {
  type: 'snippet.updated'
  data: {
    snippetId: string
    version: number
    changedBy?: string
    changes: string[]
  }
}

export interface SnippetRetrievedEvent extends DomainEvent {
  type: 'snippet.retrieved'
  data: {
    snippetId: string
    scenarioKey?: string
    communityId?: string
    userId?: string
    score?: number
  }
}

// Collection events
export interface CollectionCreatedEvent extends DomainEvent {
  type: 'collection.created'
  data: {
    collectionId: string
    name: string
    communityId?: string
    createdBy?: string
  }
}

export interface CollectionPublishedEvent extends DomainEvent {
  type: 'collection.published'
  data: {
    collectionId: string
    snippetCount: number
  }
}

// Scenario events
export interface ScenarioUsedEvent extends DomainEvent {
  type: 'scenario.used'
  data: {
    scenarioKey: string
    snippetId: string
    communityId?: string
  }
}

// Tag events
export interface TagCreatedEvent extends DomainEvent {
  type: 'tag.created'
  data: {
    tagId: string
    name: string
    category: string
  }
}

// User interaction events
export interface SnippetFavoritedEvent extends DomainEvent {
  type: 'snippet.favorited'
  data: {
    snippetId: string
    userId: string
  }
}

export interface SnippetReactionEvent extends DomainEvent {
  type: 'snippet.reaction'
  data: {
    snippetId: string
    userId?: string
    reaction: 'helpful' | 'not_helpful' | 'favorite' | 'skip'
  }
}

// Event type union
export type AllEvents =
  | SnippetCreatedEvent
  | SnippetUpdatedEvent
  | SnippetRetrievedEvent
  | CollectionCreatedEvent
  | CollectionPublishedEvent
  | ScenarioUsedEvent
  | TagCreatedEvent
  | SnippetFavoritedEvent
  | SnippetReactionEvent

// Event names for subscription
export const EventNames = {
  SNIPPET_CREATED: 'snippet.created',
  SNIPPET_UPDATED: 'snippet.updated',
  SNIPPET_RETRIEVED: 'snippet.retrieved',
  COLLECTION_CREATED: 'collection.created',
  COLLECTION_PUBLISHED: 'collection.published',
  SCENARIO_USED: 'scenario.used',
  TAG_CREATED: 'tag.created',
  SNIPPET_FAVORITED: 'snippet.favorited',
  SNIPPET_REACTION: 'snippet.reaction',
} as const
