import { seedDemoHealthSetup } from '@/features/diagnosis'
import { seedDemoMeasurements } from '@/features/measurements'
import { seedDemoPantry } from '@/features/pantry'
import { seedDemoPlan } from '@/features/plan'

// Composes the per-feature demo seeds; runs only when the demo user is first created, before the plan reads the goal.
export async function seedDemoData(userId: string): Promise<void> {
  seedDemoPantry(userId)
  seedDemoMeasurements(userId)
  seedDemoHealthSetup(userId)
  await seedDemoPlan(userId)
}
