import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { dayRange, parseDateParam, todayString } from "@/lib/date";
import { DatePicker } from "./date-picker";

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const { date: dateParam } = await searchParams;
  const date =
    parseDateParam(typeof dateParam === "string" ? dateParam : undefined) ??
    todayString();
  const { start, end } = dayRange(date);

  const rows = await db.query.workouts.findMany({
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

  console.log('rows', rows);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 pb-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <DatePicker value={date} />
      </div>

      {rows.length === 0 ? (
        <p className="text-muted-foreground">No workouts logged on {date}.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((w) => (
            <li key={w.id} className="rounded-lg border p-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-semibold">{w.name ?? "Untitled workout"} [{w.id}]</h2>
                <span className="text-sm text-muted-foreground">
                  {w.startedAt.toISOString().slice(11, 16)} UTC
                  {w.completedAt
                    ? ` – ${w.completedAt.toISOString().slice(11, 16)}`
                    : ""}
                </span>
              </div>
              {w.workoutExercises.length > 0 && (
                <ol className="mt-3 list-decimal pl-5 text-sm">
                  {w.workoutExercises.map((we) => (
                    <li key={we.id}>{we.exercise?.name} ({we.exerciseId})</li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
