import { z } from "zod";

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200, "Title must be at most 200 characters"),
  description: z.string().trim().max(2000, "Description must be at most 2000 characters").optional().nullable(),
  type: z.enum(["power_outage", "exploded_transformer", "scheduled_brownout", "voltage_fluctuation", "fallen_pole", "other"]),
  status: z.enum(["active", "ongoing", "scheduled", "restored"]).default("active"),
  severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  area: z.string().trim().min(1, "Area is required").max(100),
  barangay: z.string().trim().max(100).optional().nullable(),
  provider: z.string().trim().max(100).optional().nullable(),
  sourceType: z.enum(["community", "official"]).default("community"),
  verificationStatus: z.enum(["unverified", "verified", "official"]).default("unverified"),
  // http(s) only: .url() alone accepts javascript: URLs, which are rendered as links.
  sourceUrl: z
    .string()
    .trim()
    .max(2000)
    .url("Source link must be a valid URL")
    .regex(/^https?:\/\//i, "Source link must start with http:// or https://")
    .optional()
    .nullable()
    .or(z.literal("")),
  reporterName: z.string().trim().max(100, "Reporter name must be at most 100 characters").optional().nullable(),
  affectedHouseholds: z
    .preprocess(
      (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
      z
        .number({ invalid_type_error: "Homes affected must be a valid number" })
        .int("Homes affected must be a whole number")
        .min(0, "Homes affected cannot be negative")
        .max(10_000_000, "Homes affected exceeds reasonable limit")
        .nullable()
    )
    .optional()
    .nullable(),
  verified: z.boolean().default(false),
  confirmationsCount: z
    .preprocess(
      (val) => (val === "" || val === null || val === undefined ? 1 : Number(val)),
      z.number().int().min(1, "Confirmations count must be at least 1")
    )
    .default(1),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  startTime: z.string().datetime().optional(),
});

export const updateIncidentSchema = createIncidentSchema.partial().extend({
  confirmationsCount: z
    .preprocess(
      (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
      z.number().int().min(1, "Confirmations must be at least 1").optional()
    ),
  flagCount: z
    .preprocess(
      (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
      z.number().int().min(0, "Flag count cannot be negative").optional()
    ),
});

export const registerSchema = z.object({
  name: z
    .string()
    .transform((s) => s.replace(/[<>&]/g, "").trim())
    .pipe(z.string().min(2, "Name must be at least 2 characters").max(100)),
  email: z.string().trim().toLowerCase().email("Invalid email address").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
  confirmPassword: z.string().optional(),
}).refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .transform((s) => s.replace(/[<>&]/g, "").trim())
    .pipe(z.string().min(2, "Name must be at least 2 characters").max(100))
    .optional(),
  email: z.string().trim().toLowerCase().email("Invalid email address").max(254).optional(),
});
