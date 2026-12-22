import { z } from "zod";

// UTC, like the backend, which checks these rules again.
export const today = () => new Date().toISOString().slice(0, 10);

export const requestSchema = z
  .object({
    startDate: z.string().min(1, "Pick a start date.").refine((date) => !date || date >= today(), "Pick a date from today on."),
    endDate: z.string().min(1, "Pick an end date."),
  })
  .refine(({ startDate, endDate }) => !startDate || !endDate || endDate >= startDate, {
    path: ["endDate"],
    message: "The end can't be before the start.",
    // Without this, Zod skips the rule while another field is wrong.
    when: () => true,
  });
