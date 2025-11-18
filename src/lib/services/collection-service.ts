import { prisma } from '../prisma'
import { logger } from '../logger'
import { adapters } from '../adapters/registry'
import { EventNames } from '../events'

export interface CreateCollectionInput {
  name: string
  description?: string
  communityId?: string
  isPublic?: boolean
  isOrdered?: boolean
  createdBy?: string
  metadata?: Record<string, any>
}

export interface AddSnippetsToCollectionInput {
  collectionId: string
  snippetIds: string[]
  maintainOrder?: boolean
}

export class CollectionService {
  /**
   * Create a new collection
   */
  async createCollection(input: CreateCollectionInput) {
    const collection = await prisma.snippetCollection.create({
      data: {
        name: input.name,
        description: input.description,
        communityId: input.communityId,
        isPublic: input.isPublic ?? false,
        isOrdered: input.isOrdered ?? false,
        createdBy: input.createdBy,
        metadata: JSON.stringify(input.metadata || {}),
      },
    })

    logger.info({ collectionId: collection.id }, 'Collection created')

    // Publish event
    await adapters.eventBus.publish(EventNames.COLLECTION_CREATED, {
      type: EventNames.COLLECTION_CREATED,
      timestamp: new Date(),
      data: {
        collectionId: collection.id,
        name: collection.name,
        communityId: collection.communityId,
        createdBy: collection.createdBy,
      },
    })

    return collection
  }

  /**
   * Get collection by ID with all snippets
   */
  async getCollectionById(id: string, includeSnippets: boolean = true) {
    const collection = await prisma.snippetCollection.findUnique({
      where: { id },
      include: includeSnippets
        ? {
            items: {
              include: { snippet: true },
              orderBy: { order: 'asc' },
            },
          }
        : undefined,
    })

    if (!collection) {
      return null
    }

    return {
      ...collection,
      metadata: JSON.parse(collection.metadata as string),
      snippets: includeSnippets
        ? collection.items?.map((item) => ({
            ...item.snippet,
            order: item.order,
            addedAt: item.addedAt,
          }))
        : undefined,
    }
  }

  /**
   * List collections with filtering
   */
  async listCollections(filters: {
    communityId?: string
    isPublic?: boolean
    createdBy?: string
    limit?: number
    offset?: number
  }) {
    const where: any = {}

    if (filters.communityId !== undefined) {
      where.communityId = filters.communityId
    }
    if (filters.isPublic !== undefined) {
      where.isPublic = filters.isPublic
    }
    if (filters.createdBy) {
      where.createdBy = filters.createdBy
    }

    const [collections, total] = await Promise.all([
      prisma.snippetCollection.findMany({
        where,
        include: {
          _count: {
            select: { items: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: filters.limit || 50,
        skip: filters.offset || 0,
      }),
      prisma.snippetCollection.count({ where }),
    ])

    return {
      collections: collections.map((c) => ({
        ...c,
        metadata: JSON.parse(c.metadata as string),
        snippetCount: c._count.items,
      })),
      total,
    }
  }

  /**
   * Add snippets to collection
   */
  async addSnippetsToCollection(input: AddSnippetsToCollectionInput) {
    const collection = await prisma.snippetCollection.findUnique({
      where: { id: input.collectionId },
      include: { items: true },
    })

    if (!collection) {
      throw new Error('Collection not found')
    }

    // Get max order if maintaining order
    let currentMaxOrder = 0
    if (input.maintainOrder && collection.isOrdered) {
      currentMaxOrder =
        collection.items.reduce((max, item) => Math.max(max, item.order), 0)
    }

    // Add new items
    const items = input.snippetIds.map((snippetId, index) => ({
      collectionId: input.collectionId,
      snippetId,
      order: input.maintainOrder ? currentMaxOrder + index + 1 : 0,
    }))

    // Use createMany with skipDuplicates to avoid errors for already-added snippets
    const result = await prisma.collectionItem.createMany({
      data: items,
      skipDuplicates: true,
    })

    logger.info(
      { collectionId: input.collectionId, added: result.count },
      'Snippets added to collection'
    )

    return result
  }

  /**
   * Remove snippet from collection
   */
  async removeSnippetFromCollection(collectionId: string, snippetId: string) {
    await prisma.collectionItem.delete({
      where: {
        collectionId_snippetId: {
          collectionId,
          snippetId,
        },
      },
    })

    logger.info({ collectionId, snippetId }, 'Snippet removed from collection')
  }

  /**
   * Get a random snippet from a collection
   */
  async getRandomSnippetFromCollection(collectionId: string) {
    const items = await prisma.collectionItem.findMany({
      where: { collectionId },
      include: { snippet: true },
    })

    if (items.length === 0) {
      return null
    }

    const randomIndex = Math.floor(Math.random() * items.length)
    return items[randomIndex].snippet
  }

  /**
   * Update collection
   */
  async updateCollection(
    id: string,
    updates: Partial<Omit<CreateCollectionInput, 'createdBy'>>
  ) {
    const updateData: any = {}

    if (updates.name !== undefined) updateData.name = updates.name
    if (updates.description !== undefined) updateData.description = updates.description
    if (updates.isPublic !== undefined) updateData.isPublic = updates.isPublic
    if (updates.isOrdered !== undefined) updateData.isOrdered = updates.isOrdered
    if (updates.metadata !== undefined) updateData.metadata = JSON.stringify(updates.metadata)

    const collection = await prisma.snippetCollection.update({
      where: { id },
      data: updateData,
    })

    logger.info({ collectionId: id }, 'Collection updated')

    return collection
  }

  /**
   * Delete collection
   */
  async deleteCollection(id: string) {
    await prisma.snippetCollection.delete({
      where: { id },
    })

    logger.info({ collectionId: id }, 'Collection deleted')
  }
}

// Singleton instance
export const collectionService = new CollectionService()
