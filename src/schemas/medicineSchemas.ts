import { z } from "zod";
import { UNITS } from "../types";

const REQUIRED = "This field is required.";

const wholeNumber = (min: number, max = 100_000) =>
  z
    .string()
    .trim()
    .min(1, REQUIRED)
    .regex(/^\d+$/, "Enter a whole number.")
    .refine((v) => Number(v) >= min && Number(v) <= max, `Enter a number between ${min} and ${max}.`);

const medicineName = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .min(2, "Name must be at least 2 characters.")
  .max(80, "Name must be 80 characters or fewer.");

const isRealDate = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return y >= 2000 && date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;
};

export const medicineSchema = z.object({
  name: medicineName,
  batch: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(30, "Batch ID must be 30 characters or fewer.")
    .regex(/^[\p{L}\p{N}][\p{L}\p{N}\s._/-]*$/u, "Use letters, numbers and - . _ / only."),
  quantity: wholeNumber(1),
  unit: z.enum(UNITS),
  expiry: z.string().min(1, REQUIRED).refine(isRealDate, "Pick a valid expiry date."),
  minThreshold: wholeNumber(0),
});

export const requestSchema = z.object({
  medicine: medicineName,
  quantity: wholeNumber(1),
  unit: z.enum(UNITS),
  urgency: z.enum(["normal", "urgent"]),
  note: z.string().trim().max(200, "Keep the note under 200 characters."),
});

export type MedicineValues = z.infer<typeof medicineSchema>;
export type RequestValues = z.infer<typeof requestSchema>;
