#!/usr/bin/env tsx

/**
 * CLI tool for wisdom snippet library maintenance
 */

import { Command } from 'commander'
import { prisma } from '../lib/prisma'
import { logger } from '../lib/logger'

const program = new Command()

program
  .name('wisdom-cli')
  .description('CLI tool for Wisdom Snippet Library maintenance')
  .version('0.1.0')

// Export snippets command
program
  .command('export:snippets')
  .description('Export all snippets to JSON')
  .option('-o, --output <file>', 'Output file path', 'snippets-export.json')
  .option('-c, --community <id>', 'Filter by community ID')
  .action(async (options) => {
    try {
      const where: any = {}
      if (options.community) {
        where.communityId = options.community
      }

      const snippets = await prisma.wisdomSnippet.findMany({
        where,
        include: {
          tags: {
            include: {
              tag: true,
            },
          },
        },
      })

      const exportData = snippets.map((s) => ({
        ...s,
        themeTags: JSON.parse(s.themeTagsJson as string),
        toneTags: JSON.parse(s.toneTagsJson as string),
        normalizedTags: s.tags.map((t) => t.tag.name),
      }))

      const fs = await import('fs/promises')
      await fs.writeFile(options.output, JSON.stringify(exportData, null, 2))

      logger.info({ count: snippets.length, file: options.output }, 'Snippets exported')
      console.log(`✓ Exported ${snippets.length} snippets to ${options.output}`)
    } catch (error) {
      logger.error({ error }, 'Failed to export snippets')
      console.error('✗ Export failed:', error)
      process.exit(1)
    } finally {
      await prisma.$disconnect()
    }
  })

// Analyze usage command
program
  .command('analyze:usage')
  .description('Generate usage statistics report')
  .option('-d, --days <number>', 'Number of days to analyze', '30')
  .action(async (options) => {
    try {
      const days = parseInt(options.days)
      const since = new Date()
      since.setDate(since.getDate() - days)

      const [totalLogs, snippetStats, scenarioStats] = await Promise.all([
        prisma.snippetUsageLog.count({
          where: { createdAt: { gte: since } },
        }),
        prisma.snippetUsageLog.groupBy({
          by: ['snippetId'],
          where: { createdAt: { gte: since } },
          _count: true,
          orderBy: { _count: { snippetId: 'desc' } },
          take: 10,
        }),
        prisma.snippetUsageLog.groupBy({
          by: ['scenarioId'],
          where: {
            createdAt: { gte: since },
            scenarioId: { not: null },
          },
          _count: true,
          orderBy: { _count: { scenarioId: 'desc' } },
        }),
      ])

      console.log(`\n📊 Usage Analytics (Last ${days} days)\n`)
      console.log(`Total retrievals: ${totalLogs}`)
      console.log(`\nTop 10 Snippets:`)
      for (const stat of snippetStats) {
        const snippet = await prisma.wisdomSnippet.findUnique({
          where: { id: stat.snippetId },
          select: { text: true },
        })
        const preview = snippet?.text.substring(0, 60) + '...'
        console.log(`  ${stat._count}x - ${preview}`)
      }

      console.log(`\nScenario Usage:`)
      for (const stat of scenarioStats) {
        if (!stat.scenarioId) continue
        const scenario = await prisma.usageScenario.findUnique({
          where: { id: stat.scenarioId },
          select: { name: true },
        })
        console.log(`  ${stat._count}x - ${scenario?.name}`)
      }

      console.log()
    } catch (error) {
      logger.error({ error }, 'Failed to analyze usage')
      console.error('✗ Analysis failed:', error)
      process.exit(1)
    } finally {
      await prisma.$disconnect()
    }
  })

// Cleanup orphans command
program
  .command('cleanup:orphans')
  .description('Remove orphaned records')
  .option('--dry-run', 'Show what would be deleted without actually deleting')
  .action(async (options) => {
    try {
      // Find orphaned collection items (snippets that no longer exist)
      const orphanedItems = await prisma.$queryRaw<Array<{ id: string }>>`
        SELECT ci.id
        FROM "CollectionItem" ci
        LEFT JOIN "WisdomSnippet" ws ON ci."snippetId" = ws.id
        WHERE ws.id IS NULL
      `

      console.log(`\n🧹 Cleanup Report\n`)
      console.log(`Orphaned collection items: ${orphanedItems.length}`)

      if (!options.dryRun && orphanedItems.length > 0) {
        await prisma.collectionItem.deleteMany({
          where: {
            id: {
              in: orphanedItems.map((item) => item.id),
            },
          },
        })
        console.log(`✓ Cleaned up ${orphanedItems.length} orphaned records`)
      } else if (orphanedItems.length > 0) {
        console.log(`  (Run without --dry-run to delete)`)
      }

      console.log()
    } catch (error) {
      logger.error({ error }, 'Failed to cleanup')
      console.error('✗ Cleanup failed:', error)
      process.exit(1)
    } finally {
      await prisma.$disconnect()
    }
  })

// Stats command
program
  .command('stats')
  .description('Show database statistics')
  .action(async () => {
    try {
      const [
        snippetCount,
        scenarioCount,
        collectionCount,
        tagCount,
        usageLogCount,
      ] = await Promise.all([
        prisma.wisdomSnippet.count(),
        prisma.usageScenario.count(),
        prisma.snippetCollection.count(),
        prisma.snippetTag.count(),
        prisma.snippetUsageLog.count(),
      ])

      console.log(`\n📈 Database Statistics\n`)
      console.log(`Wisdom Snippets:    ${snippetCount}`)
      console.log(`Usage Scenarios:    ${scenarioCount}`)
      console.log(`Collections:        ${collectionCount}`)
      console.log(`Tags:               ${tagCount}`)
      console.log(`Usage Logs:         ${usageLogCount}`)
      console.log()
    } catch (error) {
      logger.error({ error }, 'Failed to get stats')
      console.error('✗ Stats failed:', error)
      process.exit(1)
    } finally {
      await prisma.$disconnect()
    }
  })

program.parse()
