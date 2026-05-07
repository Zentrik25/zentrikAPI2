import { z } from "zod";

export interface ExampleItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export const createExampleSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(1, "Description is required").max(500),
});

export type CreateExampleInput = z.infer<typeof createExampleSchema>;
