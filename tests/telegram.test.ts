import { describe, it, expect, vi, beforeEach } from "vitest";
import { formatSubmissionMessage, sendTelegramNotification } from "../lib/telegram";

const input = {
  name: "Aina", email: "a@b.com", company: "Klinik Sihat",
  problem: "Weekly report takes hours.", currentTools: "Excel",
  desiredOutcome: "One dashboard", website: "" as const, startedAt: 0,
};

describe("telegram", () => {
  beforeEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("formats message with all provided fields", () => {
    const msg = formatSubmissionMessage(input);
    expect(msg).toContain("Aina");
    expect(msg).toContain("Klinik Sihat");
    expect(msg).toContain("Weekly report takes hours.");
  });
  it("returns false when env vars missing", async () => {
    expect(await sendTelegramNotification(input)).toBe(false);
  });
  it("returns true on 200, calls correct endpoint", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "tok");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendTelegramNotification(input)).toBe(true);
    expect(fetchMock.mock.calls[0][0]).toContain("api.telegram.org/bottok/sendMessage");
  });
  it("returns false on network error (never throws)", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "tok");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await sendTelegramNotification(input)).toBe(false);
  });
});
