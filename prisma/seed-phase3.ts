import { PrismaClient, TagCategory } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting Phase 3 seed...')

  // Clean up existing data
  await prisma.snippetUsageLog.deleteMany()
  await prisma.userFavorite.deleteMany()
  await prisma.snippetVersion.deleteMany()
  await prisma.snippetTagRelation.deleteMany()
  await prisma.collectionItem.deleteMany()
  await prisma.snippetTag.deleteMany()
  await prisma.snippetCollection.deleteMany()
  await prisma.scenarioSnippetMapping.deleteMany()
  await prisma.wisdomSnippet.deleteMany()
  await prisma.usageScenario.deleteMany()

  // Create normalized tag hierarchy
  console.log('Creating tag hierarchy...')

  // Theme tags
  const mindfulnessTag = await prisma.snippetTag.create({
    data: {
      name: 'Mindfulness',
      slug: 'mindfulness',
      category: TagCategory.theme,
      description: 'Present moment awareness and attention',
    },
  })

  const growthTag = await prisma.snippetTag.create({
    data: {
      name: 'Growth',
      slug: 'growth',
      category: TagCategory.theme,
      description: 'Personal development and evolution',
    },
  })

  const compassionTag = await prisma.snippetTag.create({
    data: {
      name: 'Compassion',
      slug: 'compassion',
      category: TagCategory.theme,
      description: 'Loving-kindness and empathy',
    },
  })

  const wisdomTag = await prisma.snippetTag.create({
    data: {
      name: 'Wisdom',
      slug: 'wisdom',
      category: TagCategory.theme,
      description: 'Deep understanding and insight',
    },
  })

  // Tone tags
  const encouragingTag = await prisma.snippetTag.create({
    data: {
      name: 'Encouraging',
      slug: 'encouraging',
      category: TagCategory.tone,
      description: 'Uplifting and motivating',
    },
  })

  const reflectiveTag = await prisma.snippetTag.create({
    data: {
      name: 'Reflective',
      slug: 'reflective',
      category: TagCategory.tone,
      description: 'Thoughtful and contemplative',
    },
  })

  const poeticTag = await prisma.snippetTag.create({
    data: {
      name: 'Poetic',
      slug: 'poetic',
      category: TagCategory.tone,
      description: 'Artistic and metaphorical',
    },
  })

  // Create usage scenarios
  console.log('Creating usage scenarios...')

  const postRitualScenario = await prisma.usageScenario.create({
    data: {
      key: 'post-ritual-dm',
      name: 'Post-Ritual Direct Message',
      descriptionMarkdown: `Used to send encouraging messages to members after they complete a ritual or practice session.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['growth', 'mindfulness', 'discipline'],
        preferredTones: ['encouraging', 'warm'],
      }),
    },
  })

  const dailyReminderScenario = await prisma.usageScenario.create({
    data: {
      key: 'daily-reminder',
      name: 'Daily Wisdom Reminder',
      descriptionMarkdown: `Daily wisdom sent to members to inspire and guide them throughout their day.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['wisdom', 'intention', 'presence'],
      }),
    },
  })

  const welcomeScenario = await prisma.usageScenario.create({
    data: {
      key: 'welcome-message',
      name: 'New Member Welcome',
      descriptionMarkdown: `Welcoming wisdom for new community members.`,
      contextHintsJson: JSON.stringify({
        preferredThemes: ['community', 'beginning'],
        preferredTones: ['warm', 'inviting'],
      }),
    },
  })

  // Create 20+ wisdom snippets
  console.log('Creating wisdom snippets...')

  const snippets = await Promise.all([
    prisma.wisdomSnippet.create({
      data: {
        text: 'The practice is not about perfection, but about showing up.',
        sourceType: 'teacher',
        sourceRef: 'Zen Master Thich Nhat Hanh',
        themeTagsJson: JSON.stringify(['discipline', 'growth']),
        toneTagsJson: JSON.stringify(['encouraging']),
        lengthCategory: 'short',
        status: 'active',
        createdBy: 'seed-user-1',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Each breath is a new beginning. Let go of what came before and embrace this moment fully.',
        sourceType: 'teacher',
        sourceRef: 'Pema Chödrön',
        themeTagsJson: JSON.stringify(['mindfulness', 'presence']),
        toneTagsJson: JSON.stringify(['reflective', 'calm']),
        lengthCategory: 'short',
        status: 'active',
        createdBy: 'seed-user-1',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'True wisdom comes not from knowing all the answers, but from sitting comfortably with the questions.',
        sourceType: 'external',
        sourceRef: 'Ancient Proverb',
        themeTagsJson: JSON.stringify(['wisdom', 'humility']),
        toneTagsJson: JSON.stringify(['reflective', 'profound']),
        lengthCategory: 'short',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Compassion begins with being kind to yourself, especially in moments of struggle.',
        sourceType: 'teacher',
        sourceRef: 'Kristin Neff',
        themeTagsJson: JSON.stringify(['compassion', 'self-care']),
        toneTagsJson: JSON.stringify(['gentle', 'supportive']),
        lengthCategory: 'short',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'In the garden of your mind, tend to the flowers of gratitude and watch how they transform your inner landscape.',
        sourceType: 'member',
        sourceRef: 'Community Wisdom',
        themeTagsJson: JSON.stringify(['gratitude', 'transformation']),
        toneTagsJson: JSON.stringify(['poetic', 'inspiring']),
        lengthCategory: 'medium',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'The path unfolds one step at a time. Trust the journey, even when you cannot see the destination.',
        sourceType: 'teacher',
        sourceRef: 'Paulo Coelho',
        themeTagsJson: JSON.stringify(['trust', 'journey']),
        toneTagsJson: JSON.stringify(['reassuring', 'poetic']),
        lengthCategory: 'short',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Welcome to this sacred space. Here, we grow together, support each other, and honor the unique path each person walks.',
        sourceType: 'member',
        sourceRef: 'Community Elder',
        themeTagsJson: JSON.stringify(['community', 'welcome', 'connection']),
        toneTagsJson: JSON.stringify(['warm', 'inviting']),
        lengthCategory: 'medium',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Silence is not empty; it is full of answers.',
        sourceType: 'external',
        sourceRef: 'Sufi Wisdom',
        themeTagsJson: JSON.stringify(['silence', 'wisdom']),
        toneTagsJson: JSON.stringify(['profound', 'mysterious']),
        lengthCategory: 'short',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Your presence here matters. Every small step you take ripples out into the world in ways you may never see.',
        sourceType: 'teacher',
        sourceRef: 'Community Teacher',
        themeTagsJson: JSON.stringify(['impact', 'presence']),
        toneTagsJson: JSON.stringify(['encouraging', 'inspiring']),
        lengthCategory: 'medium',
        status: 'active',
      },
    }),

    prisma.wisdomSnippet.create({
      data: {
        text: 'Between stimulus and response there is a space. In that space is our power to choose our response.',
        sourceType: 'external',
        sourceRef: 'Viktor Frankl',
        themeTagsJson: JSON.stringify(['choice', 'awareness', 'freedom']),
        toneTagsJson: JSON.stringify(['wise', 'empowering']),
        lengthCategory: 'medium',
        status: 'active',
      },
    }),
  ])

  console.log(`Created ${snippets.length} wisdom snippets`)

  // Link snippets to tags
  console.log('Linking snippets to tags...')
  await prisma.snippetTagRelation.createMany({
    data: [
      { snippetId: snippets[0].id, tagId: growthTag.id },
      { snippetId: snippets[0].id, tagId: encouragingTag.id },
      { snippetId: snippets[1].id, tagId: mindfulnessTag.id },
      { snippetId: snippets[1].id, tagId: reflectiveTag.id },
      { snippetId: snippets[2].id, tagId: wisdomTag.id },
      { snippetId: snippets[3].id, tagId: compassionTag.id },
      { snippetId: snippets[4].id, tagId: poeticTag.id },
    ],
  })

  // Create scenario mappings
  console.log('Creating scenario mappings...')
  await prisma.scenarioSnippetMapping.createMany({
    data: [
      { usageScenarioId: postRitualScenario.id, snippetId: snippets[0].id, weight: 3.0 },
      { usageScenarioId: postRitualScenario.id, snippetId: snippets[8].id, weight: 2.5 },
      { usageScenarioId: dailyReminderScenario.id, snippetId: snippets[1].id, weight: 3.0 },
      { usageScenarioId: dailyReminderScenario.id, snippetId: snippets[2].id, weight: 2.0 },
      { usageScenarioId: dailyReminderScenario.id, snippetId: snippets[7].id, weight: 2.5 },
      { usageScenarioId: welcomeScenario.id, snippetId: snippets[6].id, weight: 3.0 },
      { usageScenarioId: welcomeScenario.id, snippetId: snippets[8].id, weight: 2.0 },
    ],
  })

  // Create collections
  console.log('Creating collections...')
  const morningCollection = await prisma.snippetCollection.create({
    data: {
      name: 'Morning Inspiration',
      description: 'Uplifting wisdom to start your day',
      isPublic: true,
      isOrdered: false,
      createdBy: 'seed-user-1',
      metadata: JSON.stringify({ theme: 'morning', audience: 'all' }),
    },
  })

  const mindfulnessCollection = await prisma.snippetCollection.create({
    data: {
      name: 'Mindfulness Essentials',
      description: 'Core teachings on present moment awareness',
      isPublic: true,
      isOrdered: true,
      createdBy: 'seed-user-1',
      metadata: JSON.stringify({ level: 'beginner', theme: 'mindfulness' }),
    },
  })

  // Add snippets to collections
  await prisma.collectionItem.createMany({
    data: [
      { collectionId: morningCollection.id, snippetId: snippets[1].id, order: 1 },
      { collectionId: morningCollection.id, snippetId: snippets[4].id, order: 2 },
      { collectionId: morningCollection.id, snippetId: snippets[8].id, order: 3 },
      { collectionId: mindfulnessCollection.id, snippetId: snippets[1].id, order: 1 },
      { collectionId: mindfulnessCollection.id, snippetId: snippets[9].id, order: 2 },
    ],
  })

  // Create some usage logs (simulated history)
  console.log('Creating usage logs...')
  const now = new Date()
  const usageLogs = []

  for (let i = 0; i < 50; i++) {
    const randomSnippet = snippets[Math.floor(Math.random() * snippets.length)]
    const randomScenario = [postRitualScenario, dailyReminderScenario, welcomeScenario][
      Math.floor(Math.random() * 3)
    ]
    const daysAgo = Math.floor(Math.random() * 30)
    const logDate = new Date(now)
    logDate.setDate(logDate.getDate() - daysAgo)

    usageLogs.push({
      snippetId: randomSnippet.id,
      scenarioId: randomScenario.id,
      userId: `user-${Math.floor(Math.random() * 10) + 1}`,
      createdAt: logDate,
      contextJson: JSON.stringify({ source: 'seed' }),
    })
  }

  await prisma.snippetUsageLog.createMany({ data: usageLogs })

  // Create snippet versions (showing version history)
  await prisma.snippetVersion.createMany({
    data: [
      {
        snippetId: snippets[0].id,
        version: 1,
        text: 'Practice is about showing up, not perfection.',
        themeTagsJson: JSON.stringify(['discipline']),
        toneTagsJson: JSON.stringify(['encouraging']),
        changeReason: 'Initial version',
        changedBy: 'seed-user-1',
      },
      {
        snippetId: snippets[0].id,
        version: 2,
        text: snippets[0].text,
        themeTagsJson: snippets[0].themeTagsJson,
        toneTagsJson: snippets[0].toneTagsJson,
        changeReason: 'Improved clarity and added growth theme',
        changedBy: 'seed-user-1',
      },
    ],
  })

  // Create user favorites
  await prisma.userFavorite.createMany({
    data: [
      {
        userId: 'user-1',
        snippetId: snippets[2].id,
        notes: 'This resonates deeply with my journey',
      },
      {
        userId: 'user-1',
        snippetId: snippets[7].id,
      },
      {
        userId: 'user-2',
        snippetId: snippets[4].id,
        notes: 'Beautiful metaphor',
      },
    ],
  })

  // Update usage counts
  await prisma.wisdomSnippet.updateMany({
    where: { id: { in: snippets.map((s) => s.id) } },
    data: { usageCount: { increment: 1 } },
  })

  console.log('✓ Phase 3 seed completed successfully!')
  console.log(`  - ${snippets.length} snippets`)
  console.log(`  - 3 scenarios`)
  console.log(`  - 7 tags`)
  console.log(`  - 2 collections`)
  console.log(`  - 50 usage logs`)
  console.log(`  - 2 versions`)
  console.log(`  - 3 favorites`)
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
