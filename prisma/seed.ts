import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Clean up existing data
  await prisma.scenarioSnippetMapping.deleteMany()
  await prisma.wisdomSnippet.deleteMany()
  await prisma.usageScenario.deleteMany()

  // Create usage scenarios
  const postRitualScenario = await prisma.usageScenario.create({
    data: {
      key: 'post-ritual-dm',
      name: 'Post-Ritual Direct Message',
      descriptionMarkdown: `Used to send encouraging messages to members after they complete a ritual or practice session.
These snippets should be uplifting, acknowledging, and help reinforce the value of their practice.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['growth', 'mindfulness', 'discipline'],
        preferredTones: ['encouraging', 'warm'],
        preferredLength: 'short',
      }),
    },
  })

  const dailyReminderScenario = await prisma.usageScenario.create({
    data: {
      key: 'daily-reminder',
      name: 'Daily Wisdom Reminder',
      descriptionMarkdown: `Daily wisdom sent to members to inspire and guide them throughout their day.
These should be thoughtful, actionable, and encourage reflection.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['wisdom', 'intention', 'presence'],
        preferredTones: ['reflective', 'inspiring'],
      }),
    },
  })

  const contentGenerationScenario = await prisma.usageScenario.create({
    data: {
      key: 'content-generation',
      name: 'Content Generation',
      descriptionMarkdown: `Used when generating content for blog posts, newsletters, or social media.
These snippets serve as inspiration or direct quotes.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['teaching', 'wisdom', 'community'],
        preferredTones: ['authoritative', 'inspiring'],
        preferredLength: 'medium',
      }),
    },
  })

  // Create wisdom snippets
  const snippet1 = await prisma.wisdomSnippet.create({
    data: {
      text: 'The practice is not about perfection, but about showing up.',
      sourceType: 'teacher',
      sourceRef: 'Zen Master Thich Nhat Hanh',
      themeTagsJson: JSON.stringify(['discipline', 'growth', 'mindfulness']),
      toneTagsJson: JSON.stringify(['encouraging', 'gentle']),
      lengthCategory: 'short',
    },
  })

  const snippet2 = await prisma.wisdomSnippet.create({
    data: {
      text: "Each breath is a new beginning. Let go of what came before and embrace this moment fully.",
      sourceType: 'teacher',
      sourceRef: 'Pema Chödrön',
      themeTagsJson: JSON.stringify(['mindfulness', 'presence', 'letting-go']),
      toneTagsJson: JSON.stringify(['reflective', 'calm']),
      lengthCategory: 'short',
    },
  })

  const snippet3 = await prisma.wisdomSnippet.create({
    data: {
      text: 'True wisdom comes not from knowing all the answers, but from sitting comfortably with the questions.',
      sourceType: 'external',
      sourceRef: 'Ancient Proverb',
      themeTagsJson: JSON.stringify(['wisdom', 'humility', 'learning']),
      toneTagsJson: JSON.stringify(['reflective', 'profound']),
      lengthCategory: 'short',
    },
  })

  const snippet4 = await prisma.wisdomSnippet.create({
    data: {
      text: "You've taken another step on your journey today. That commitment, that choice to show up - that's where transformation begins. Not in grand gestures, but in these quiet moments of dedication.",
      sourceType: 'teacher',
      sourceRef: 'Community Teacher',
      themeTagsJson: JSON.stringify(['growth', 'discipline', 'transformation']),
      toneTagsJson: JSON.stringify(['encouraging', 'warm', 'acknowledging']),
      lengthCategory: 'medium',
    },
  })

  const snippet5 = await prisma.wisdomSnippet.create({
    data: {
      text: 'Before you begin your day, ask yourself: What intention do I bring to this moment? Let that intention guide your actions, your words, and your presence.',
      sourceType: 'teacher',
      sourceRef: 'Morning Practice Guide',
      themeTagsJson: JSON.stringify(['intention', 'presence', 'mindfulness']),
      toneTagsJson: JSON.stringify(['reflective', 'guiding']),
      lengthCategory: 'medium',
    },
  })

  const snippet6 = await prisma.wisdomSnippet.create({
    data: {
      text: 'Community is not just about being together. It is about growing together, holding space for each other, and celebrating the unique path each person walks while honoring our shared humanity.',
      sourceType: 'member',
      sourceRef: 'Community Reflection',
      themeTagsJson: JSON.stringify(['community', 'connection', 'growth']),
      toneTagsJson: JSON.stringify(['inspiring', 'warm']),
      lengthCategory: 'medium',
    },
  })

  const snippet7 = await prisma.wisdomSnippet.create({
    data: {
      text: 'In stillness, we find clarity. In silence, we hear truth. In practice, we discover ourselves.',
      sourceType: 'teacher',
      sourceRef: 'Meditation Teaching',
      themeTagsJson: JSON.stringify(['meditation', 'self-discovery', 'stillness']),
      toneTagsJson: JSON.stringify(['profound', 'poetic']),
      lengthCategory: 'short',
    },
  })

  const snippet8 = await prisma.wisdomSnippet.create({
    data: {
      text: "The path of growth is rarely linear. There will be days of expansion and days of retreat. Both are necessary. Trust the rhythm of your own becoming.",
      sourceType: 'teacher',
      sourceRef: 'Teaching on Growth',
      themeTagsJson: JSON.stringify(['growth', 'patience', 'trust']),
      toneTagsJson: JSON.stringify(['reassuring', 'wise']),
      lengthCategory: 'medium',
    },
  })

  // Create mappings for post-ritual scenario
  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: postRitualScenario.id,
      snippetId: snippet1.id,
      weight: 3.0, // High weight - perfect match
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: postRitualScenario.id,
      snippetId: snippet4.id,
      weight: 3.0, // High weight - perfect match
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: postRitualScenario.id,
      snippetId: snippet8.id,
      weight: 2.0, // Good match
    },
  })

  // Create mappings for daily reminder scenario
  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: dailyReminderScenario.id,
      snippetId: snippet2.id,
      weight: 3.0,
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: dailyReminderScenario.id,
      snippetId: snippet5.id,
      weight: 3.0,
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: dailyReminderScenario.id,
      snippetId: snippet3.id,
      weight: 2.0,
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: dailyReminderScenario.id,
      snippetId: snippet7.id,
      weight: 2.5,
    },
  })

  // Create mappings for content generation scenario
  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: contentGenerationScenario.id,
      snippetId: snippet3.id,
      weight: 2.5,
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: contentGenerationScenario.id,
      snippetId: snippet6.id,
      weight: 3.0,
    },
  })

  await prisma.scenarioSnippetMapping.create({
    data: {
      usageScenarioId: contentGenerationScenario.id,
      snippetId: snippet8.id,
      weight: 2.5,
    },
  })

  console.log('Seed completed successfully!')
  console.log(`Created ${3} scenarios`)
  console.log(`Created ${8} wisdom snippets`)
  console.log(`Created ${10} scenario-snippet mappings`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
