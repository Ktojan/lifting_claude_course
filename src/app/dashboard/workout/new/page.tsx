import { auth } from "@clerk/nextjs/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WorkoutForm } from "./workout-form";

export default async function NewWorkoutPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-6 pb-16">
      <Card>
        <CardHeader>
          <CardTitle>New workout</CardTitle>
          <CardDescription>Log a new workout session.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkoutForm />
        </CardContent>
      </Card>
    </main>
  );
}
