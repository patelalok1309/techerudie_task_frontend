import { z } from "zod";

export const createProductSchema = z.object({
    name: z
        .string({
            error: (issue) =>
                issue.input === undefined ? "Name is required" : "Name must be a string",
        })
        .min(1, "Name cannot be empty")
        .trim(),
    description: z
        .string({
            error: (issue) =>
                issue.input === undefined ? "Description is required" : "Description must be a string",
        })
        .min(1, "Description cannot be empty"),
    quantity: z
        .number({
            error: (issue) =>
                issue.input === undefined ? "Quantity is required" : "Quantity must be a number",
        })
        .int("Quantity must be a whole number")
        .min(0, "Quantity cannot be negative"),
    categoryIds: z
        .array(z.string())
        .min(1, "Please select at least one category"),
});

export type CreateProductFormData = z.infer<typeof createProductSchema>;
