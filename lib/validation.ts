import { z } from "zod";

export const submissionSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(200),
  company: z.string().max(200).optional().default(""),
  problem: z.string().min(10).max(5000),
  currentTools: z.string().max(2000).optional().default(""),
  desiredOutcome: z.string().max(2000).optional().default(""),
  website: z.literal("").optional().default(""), // honeypot — any content fails
  startedAt: z.coerce.number(),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
