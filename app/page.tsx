import { redirect } from "next/navigation";

import { TaskBoard } from "@/components/task-board";
import type { Task } from "@/components/task-board";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claimsError || !claims?.sub) {
    redirect("/auth/login");
  }

  const { data, error } = await supabase
    .from("tasks")
    .select("id, user_id, title, importance, status, created_at")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  return (
    <TaskBoard
      email={typeof claims.email === "string" ? claims.email : "내 계정"}
      initialTasks={(data ?? []) as Task[]}
      initialError={Boolean(error)}
    />
  );
}
