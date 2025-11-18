import { z } from 'zod'
import { SourceType, LengthCategory } from '@prisma/client'

// Enum schemas
export const sourceTypeSchema = z.nativeEnum(SourceType)
export const lengthCategorySchema = z.nativeEnum(LengthCategory)

// WisdomSnippet validation schemas
export const createSnippetSchema = z.object({
  communityId: z.string().optional().nullable(),
  text: z.string().min(1, 'Text is required').max(5000, 'Text too long'),
  sourceType: sourceTypeSchema,
  sourceRef: z.string().optional().nullable(),
  themeTags: z.array(z.string()).default([]),
  toneTags: z.array(z.string()).default([]),
  lengthCategory: lengthCategorySchema.optional(),
})

export const updateSnippetSchema = z.object({
  communityId: z.string().optional().nullable(),
  text: z.string().min(1).max(5000).optional(),
  sourceType: sourceTypeSchema.optional(),
  sourceRef: z.string().optional().nullable(),
  themeTags: z.array(z.string()).optional(),
  toneTags: z.array(z.string()).optional(),
  lengthCategory: lengthCategorySchema.optional(),
})

// UsageScenario validation schemas
export const createScenarioSchema = z.object({
  key: z
    .string()
    .min(1, 'Key is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Key must be lowercase alphanumeric with hyphens'),
  name: z.string().min(1, 'Name is required').max(200),
  descriptionMarkdown: z.string().min(1, 'Description is required'),
  contextHints: z.record(z.any()).optional().default({}),
})

export const updateScenarioSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  name: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().min(1).optional(),
  contextHints: z.record(z.any()).optional(),
})

// ScenarioSnippetMapping validation schemas
export const createMappingSchema = z.object({
  usageScenarioId: z.string().min(1, 'Usage scenario ID is required'),
  snippetId: z.string().min(1, 'Snippet ID is required'),
  weight: z.number().min(0).max(100).default(1.0),
})

export const updateMappingSchema = z.object({
  weight: z.number().min(0).max(100),
})

// Query parameter schemas
export const randomSnippetQuerySchema = z.object({
  theme: z.string().optional(),
  tone: z.string().optional(),
  scenarioKey: z.string().optional(),
  communityId: z.string().optional(),
  lengthCategory: lengthCategorySchema.optional(),
  debug: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
})

export const searchSnippetsQuerySchema = z.object({
  q: z.string().min(1, 'Search query is required'),
  theme: z.string().optional(),
  tone: z.string().optional(),
  communityId: z.string().optional(),
  lengthCategory: lengthCategorySchema.optional(),
  limit: z
    .string()
    .optional()
    .default('20')
    .transform((val) => parseInt(val, 10)),
  offset: z
    .string()
    .optional()
    .default('0')
    .transform((val) => parseInt(val, 10)),
})

export const listSnippetsQuerySchema = z.object({
  communityId: z.string().optional(),
  sourceType: sourceTypeSchema.optional(),
  lengthCategory: lengthCategorySchema.optional(),
  limit: z
    .string()
    .optional()
    .default('100')
    .transform((val) => parseInt(val, 10)),
  offset: z
    .string()
    .optional()
    .default('0')
    .transform((val) => parseInt(val, 10)),
})

// Helper function to validate request body
export function validateBody<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data)
}

// Helper function to validate query parameters
export function validateQuery<T>(
  schema: z.ZodSchema<T>,
  searchParams: URLSearchParams
): T {
  const obj: Record<string, string> = {}
  searchParams.forEach((value, key) => {
    obj[key] = value
  })
  return schema.parse(obj)
}

// Type exports
export type CreateSnippetInput = z.infer<typeof createSnippetSchema>
export type UpdateSnippetInput = z.infer<typeof updateSnippetSchema>
export type CreateScenarioInput = z.infer<typeof createScenarioSchema>
export type UpdateScenarioInput = z.infer<typeof updateScenarioSchema>
export type CreateMappingInput = z.infer<typeof createMappingSchema>
export type UpdateMappingInput = z.infer<typeof updateMappingSchema>
export type RandomSnippetQuery = z.infer<typeof randomSnippetQuerySchema>
export type SearchSnippetsQuery = z.infer<typeof searchSnippetsQuerySchema>
export type ListSnippetsQuery = z.infer<typeof listSnippetsQuerySchema>
