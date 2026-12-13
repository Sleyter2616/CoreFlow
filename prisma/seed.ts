import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { hash } from 'bcryptjs'
import { localDatabaseUrl } from '../src/lib/database'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: localDatabaseUrl() }),
})

const exercises = [
  { id: 'pushups', name: 'Push-ups', muscle: ['chest', 'arms'], equipment: ['none'] },
  { id: 'squats', name: 'Squats', muscle: ['legs'], equipment: ['none'] },
  { id: 'running', name: 'Running', muscle: ['cardio'], equipment: ['none'] },
  { id: 'plank', name: 'Plank', muscle: ['core'], equipment: ['none'] },
  { id: 'floor-press', name: 'Dumbbell Floor Press', muscle: ['chest'], equipment: ['dumbbells'] },
  { id: 'barbell-row', name: 'Barbell Row', muscle: ['back'], equipment: ['barbell'] },
  { id: 'dumbbell-row', name: 'Dumbbell Row', muscle: ['back'], equipment: ['dumbbells'] },
  { id: 'bench-press', name: 'Barbell Bench Press', muscle: ['chest'], equipment: ['barbell', 'bench'] },
  { id: 'press', name: 'Overhead Press', muscle: ['shoulders'], equipment: ['barbell'] },
  { id: 'goblet-squat', name: 'Goblet Squat', muscle: ['legs'], equipment: ['kettlebells'] },
  { id: 'pull-up', name: 'Pull-up', muscle: ['back'], equipment: ['pull_up_bar'] },
  { id: 'band-curl', name: 'Band Curl', muscle: ['arms'], equipment: ['resistance_bands'] },
]

async function seed() {
  const password = await hash('demo-only', 10)
  await prisma.$transaction(async tx => {
    await tx.exercise.createMany({
      data: exercises.map(exercise => ({
        ...exercise,
        type: exercise.id === 'running' ? 'cardio' : 'strength',
        difficulty: 'beginner',
      })),
      skipDuplicates: true,
    })
    const email = 'demo@example.test'
    if (await tx.user.findUnique({ where: { email } })) return
    await tx.user.create({
      data: {
        email,
        password,
        name: 'Demo Athlete',
        fitnessLevel: 'intermediate',
        subscription: { create: { plan: 'free', status: 'active' } },
        workouts: {
          create: [
            {
              name: 'Full Body Workout', duration: 45, calories: 300,
              type: 'strength', difficulty: 'intermediate',
              exercises: {
                create: [
                  { exerciseId: 'pushups', sets: 3, reps: 12, order: 1 },
                  { exerciseId: 'squats', sets: 4, reps: 10, order: 2 },
                ],
              },
            },
            {
              name: 'Morning Run', duration: 30, calories: 250,
              type: 'cardio', difficulty: 'beginner',
              exercises: { create: { exerciseId: 'running', sets: 1, duration: 1800, order: 1 } },
            },
          ],
        },
        personalRecords: {
          create: { exerciseId: 'pushups', type: 'maxReps', value: 12, unit: 'reps', date: new Date() },
        },
      },
    })
  })
  console.log('Local demo ready. Existing workouts and settings were preserved.')
}

seed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => prisma.$disconnect())
