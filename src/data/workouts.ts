import { db } from "@/db";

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
