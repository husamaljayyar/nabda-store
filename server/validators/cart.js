import { z } from "zod";

const slug = z.string().trim().min(1).max(100);

export const addToBagSchema = z.object({
  slug,
  quantity: z.number().int().min(1).max(20),
});

export const updateBagQuantitySchema = z.object({
  slug,
  quantity: z.number().int().min(1).max(20),
});

export const removeFromBagSchema = z.object({ slug });
