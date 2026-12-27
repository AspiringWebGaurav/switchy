import { z } from "zod";

export const createSessionSchema = z.object({
  idToken: z.string().trim().min(10, "Invalid authentication token").max(16384),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
