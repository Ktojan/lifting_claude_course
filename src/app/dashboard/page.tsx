import { auth } from "@clerk/nextjs/server";
import { addDays, format, parseISO } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkoutsForUserInRange } from "@/data/workouts";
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

  const rows = await getWorkoutsForUserInRange(userId, start, end);

  const prevDate = format(addDays(parseISO(date), -1), "yyyy-MM-dd");
  const nextDate = format(addDays(parseISO(date), 1), "yyyy-MM-dd");

  const displayDate = format(parseISO(date), "do MMM yyyy");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 pb-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/dashboard?date=${prevDate}`} />}
          >
            Previous
          </Button>
          <DatePicker value={date} />
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/dashboard?date=${nextDate}`} />}
          >
            Next
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-muted-foreground">
          No workouts logged on {displayDate}.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((w) => (
            <li key={w.id}>
              <Card>
                <CardHeader>
                  <CardTitle>{w.name ?? "Untitled workout"}</CardTitle>
                  <CardDescription>
                    {format(w.startedAt, "HH:mm")}
                    {w.completedAt ? ` – ${format(w.completedAt, "HH:mm")}` : ""}
                  </CardDescription>
                </CardHeader>
                {w.workoutExercises.length > 0 && (
                  <CardContent className="flex flex-wrap gap-2">
                    {w.workoutExercises.map((we) => (
                      <Badge key={we.id} variant="secondary">
                        {we.exercise?.name}
                      </Badge>
                    ))}
                  </CardContent>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-center">
        <Button size="lg" className="h-14 px-10 text-lg" nativeButton={false} render={<Link href="/dashboard/workout/new" />}>
          Log New Workout
        </Button>
      </div>
    </main>
  );
}
