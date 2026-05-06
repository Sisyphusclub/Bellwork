import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, ProjectAssignmentRole, ProjectPriority, ProjectStatus } from '@prisma/client'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required')
}

const adapter = new PrismaPg({ connectionString: databaseUrl })
const prisma = new PrismaClient({ adapter })

async function main() {
  const [platformGroup, businessGroup] = await Promise.all([
    prisma.projectGroup.upsert({
      where: { id: '11111111-1111-1111-1111-111111111111' },
      update: { name: 'Platform' },
      create: { id: '11111111-1111-1111-1111-111111111111', name: 'Platform' },
    }),
    prisma.projectGroup.upsert({
      where: { id: '22222222-2222-2222-2222-222222222222' },
      update: { name: 'Business' },
      create: { id: '22222222-2222-2222-2222-222222222222', name: 'Business' },
    }),
  ])

  const [engineeringTeam, operationsTeam] = await Promise.all([
    prisma.team.upsert({
      where: { id: '33333333-3333-3333-3333-333333333333' },
      update: { name: 'Engineering' },
      create: { id: '33333333-3333-3333-3333-333333333333', name: 'Engineering' },
    }),
    prisma.team.upsert({
      where: { id: '44444444-4444-4444-4444-444444444444' },
      update: { name: 'Operations' },
      create: { id: '44444444-4444-4444-4444-444444444444', name: 'Operations' },
    }),
  ])

  const [alice, bob, carol, david] = await Promise.all([
    prisma.user.upsert({
      where: { id: '55555555-5555-5555-5555-555555555555' },
      update: { displayName: 'Alice Chen' },
      create: { id: '55555555-5555-5555-5555-555555555555', displayName: 'Alice Chen' },
    }),
    prisma.user.upsert({
      where: { id: '66666666-6666-6666-6666-666666666666' },
      update: { displayName: 'Bob Wang' },
      create: { id: '66666666-6666-6666-6666-666666666666', displayName: 'Bob Wang' },
    }),
    prisma.user.upsert({
      where: { id: '77777777-7777-7777-7777-777777777777' },
      update: { displayName: 'Carol Liu' },
      create: { id: '77777777-7777-7777-7777-777777777777', displayName: 'Carol Liu' },
    }),
    prisma.user.upsert({
      where: { id: '88888888-8888-8888-8888-888888888888' },
      update: { displayName: 'David Zhou' },
      create: { id: '88888888-8888-8888-8888-888888888888', displayName: 'David Zhou' },
    }),
  ])

  const projectId = '99999999-9999-9999-9999-999999999999'

  await prisma.project.upsert({
    where: { id: projectId },
    update: {
      projectGroupId: platformGroup.id,
      responsibleTeamId: engineeringTeam.id,
      projectName: 'Project Atlas',
      releaseVersion: 'v1.0',
      priority: ProjectPriority.high,
      status: ProjectStatus.in_progress,
      progress: 45,
      plannedStartDate: new Date('2026-04-01'),
      plannedEndDate: new Date('2026-06-30'),
      actualStartDate: new Date('2026-04-05'),
      actualEndDate: null,
      remark: 'Seed project for local development',
      deletedAt: null,
    },
    create: {
      id: projectId,
      projectGroupId: platformGroup.id,
      responsibleTeamId: engineeringTeam.id,
      projectName: 'Project Atlas',
      releaseVersion: 'v1.0',
      priority: ProjectPriority.high,
      status: ProjectStatus.in_progress,
      progress: 45,
      plannedStartDate: new Date('2026-04-01'),
      plannedEndDate: new Date('2026-06-30'),
      actualStartDate: new Date('2026-04-05'),
      actualEndDate: null,
      remark: 'Seed project for local development',
      rowVersion: 1,
    },
  })

  await prisma.projectAssignment.deleteMany({ where: { projectId } })

  await prisma.projectAssignment.createMany({
    data: [
      { projectId, userId: alice.id, role: ProjectAssignmentRole.project_manager },
      { projectId, userId: bob.id, role: ProjectAssignmentRole.software_owner },
      { projectId, userId: carol.id, role: ProjectAssignmentRole.software_participant },
      { projectId, userId: david.id, role: ProjectAssignmentRole.software_manager },
      { projectId, userId: bob.id, role: ProjectAssignmentRole.software_manager },
    ],
  })

  void businessGroup
  void operationsTeam
}

main()
  .catch(async (error) => {
    console.error(error)
    process.exitCode = 1
    await prisma.$disconnect()
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
