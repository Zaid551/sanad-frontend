import { z } from "zod";

/* ───────────── helpers ───────────── */

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

/** Converts Arabic digits to 0-9, strips non-digits, maps +963 / 00963 to 0, max 10 digits. */
export function normalizePhoneDigits(value: unknown): string {
  let digits = String(value ?? "")
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(EASTERN_ARABIC_INDIC.indexOf(d)))
    .replace(/\D/g, "");

  if (digits.startsWith("00963")) digits = "0" + digits.slice(5);
  else if (digits.startsWith("963")) digits = "0" + digits.slice(3);

  return digits.slice(0, 10);
}

const REQUIRED = "This field is required.";

/* ───────────── field schemas ───────────── */

/** Person name: letters in any language (Arabic included), spaces, - and '. */
export const personNameSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .regex(
    /^[\p{L}][\p{L}\p{M}\s'-]{1,29}$/u,
    "Name must be 2–30 letters (spaces, - and ' allowed).",
  );

/** Pharmacy name: may contain digits and punctuation, e.g. "Al-Shifa Pharmacy 2". */
export const pharmacyNameSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .min(2, "Pharmacy name must be at least 2 characters.")
  .max(60, "Pharmacy name must be 60 characters or fewer.");

export const emailSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email like you@example.com.");

export const registerPasswordSchema = z
  .string()
  .min(1, REQUIRED)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/,
    "Password needs 8+ characters with upper, lower case and a number.",
  );

/** Login only checks presence: never reveal password rules on sign-in. */
export const loginPasswordSchema = z.string().min(1, REQUIRED);

/** Free-text place description (city / village / street). */
export const locationTextSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .max(120, "Keep the location under 120 characters.");

/**
 * Latitude / longitude arrive as strings from the form + map picker.
 * Kept as strings so the form input type stays `string`; convert with parseFloat on submit.
 */
const coordinate = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, "Please pick the pharmacy location on the map.")
    .refine((v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= min && n <= max;
    }, `${label} must be a number between ${min} and ${max}.`);

export const latitudeSchema = coordinate("Latitude", -90, 90);
export const longitudeSchema = coordinate("Longitude", -180, 180);

/** Syrian mobile: 09XXXXXXXX. Not used by AuthPage yet – ready for profile / exchange requests. */
export const syrianPhoneSchema = z
  .string()
  .transform(normalizePhoneDigits)
  .pipe(
    z
      .string()
      .min(1, REQUIRED)
      .regex(/^09\d{8}$/, "Enter a valid Syrian number: 09XXXXXXXX (10 digits)."),
  );

/* ───────────── form schemas (AuthPage) ───────────── */

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export const registerSchema = z.object({
  pharmacyName: pharmacyNameSchema,
  pharmacistName: personNameSchema,
  email: emailSchema,
  phone: syrianPhoneSchema,
  password: registerPasswordSchema,
  location: locationTextSchema,
  latitude: latitudeSchema,
  longitude: longitudeSchema,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
