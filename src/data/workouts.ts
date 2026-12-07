import { db } from "@/db";
import { workouts } from "@/db/schema";

/**
 * Workouts (with their exercises) for a single user that started within the
 * half-open range [start, end). Always scoped to `userId`.
 */
export async function getWorkoutsForUserInRange(
  userId: string,
  start: Date,
  end: Date,
) {
  return db.query.workouts.findMany({
    where: {
      userId,
      startedAt: { gte: start, lt: end },
    },
    orderBy: { startedAt: "asc" },
    with: {
      workoutExercises: {
        orderBy: { order: "asc" },
        with: { exercise: true },
      },
    },
  });
}

/** Creates a workout owned by `userId`. */
export async function createWorkout(
  userId: string,
  data: { name: string; startedAt: Date },
) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, ...data })
    .returning();
  return workout;
}
