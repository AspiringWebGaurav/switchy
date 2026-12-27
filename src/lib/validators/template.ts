import { z } from "zod";

export const createTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required").max(80),
  description: z.string().trim().max(240).optional().default(""),
  html: z.string().min(1, "Template HTML is required").max(100_000),
  css: z.string().min(1, "Template CSS is required").max(100_000),
  preview: z.string().trim().max(500).optional(),
});

export const updateTemplateSchema = createTemplateSchema.extend({
  id: z.string().trim().min(1, "Template ID is required").max(200),
});
