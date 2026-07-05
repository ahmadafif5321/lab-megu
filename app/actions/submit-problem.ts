"use server";
import { submissionSchema } from "@/lib/validation";
import { insertSubmission } from "@/lib/db";
import { sendTelegramNotification } from "@/lib/telegram";

export type ActionState = { status: "idle" | "success" | "error"; message?: string };
const MIN_FILL_MS = 3000;

export async function submitProblem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", message: "Please check the highlighted fields." };
  if (Date.now() - parsed.data.startedAt < MIN_FILL_MS)
    return { status: "error", message: "Please check the highlighted fields." };
  try {
    insertSubmission(parsed.data);
  } catch (err) {
    console.error("[submit] db insert failed:", err);
    return { status: "error", message: "Something went wrong. Please try again, or email us directly." };
  }
  await sendTelegramNotification(parsed.data); // result ignored by design — row is already saved
  return { status: "success" };
}
