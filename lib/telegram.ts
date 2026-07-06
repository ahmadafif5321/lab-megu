import type { SubmissionInput } from "./validation";

export function formatSubmissionMessage(i: SubmissionInput): string {
  const lines = [
    "New problem submission — lab.megu.my",
    `Name: ${i.name}`,
    `Email: ${i.email}`,
    i.company ? `Company: ${i.company}` : null,
    `Problem: ${i.problem}`,
    i.currentTools ? `Current tools: ${i.currentTools}` : null,
    i.desiredOutcome ? `Desired outcome: ${i.desiredOutcome}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

export async function sendTelegramNotification(i: SubmissionInput): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: formatSubmissionMessage(i) }),
    });
    return res.ok;
  } catch (err) {
    console.error("[telegram] notification failed:", err);
    return false;
  }
}
