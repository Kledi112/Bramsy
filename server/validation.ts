import { z } from "zod";

/** Reject characters commonly used in SQL injection payloads. */
const sqlMeta = /['";\\]|--|\/\*|\*\//;

const safeName = z
  .string()
  .trim()
  .min(2, "Full name must be at least 2 characters.")
  .max(100, "Full name must be at most 100 characters.")
  .regex(
    /^[\p{L}\p{M}' -]+$/u,
    "Full name may only contain letters, spaces, hyphens, and apostrophes.",
  )
  .refine((v) => !sqlMeta.test(v), "Full name contains invalid characters.");

const safeEmail = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(255, "Email is too long.")
  .refine((v) => !sqlMeta.test(v), "Email contains invalid characters.");

const safePassword = z
  .string()
  .min(8, "Password must be 8–12 characters.")
  .max(12, "Password must be 8–12 characters.")
  .regex(
    /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{}:,.?]+$/,
    "Password contains invalid characters.",
  )
  .refine((v) => !sqlMeta.test(v), "Password contains invalid characters.");

export const signUpSchema = z.object({
  fullName: safeName,
  email: safeEmail,
  password: safePassword,
});

export const signInSchema = z.object({
  email: safeEmail,
  password: safePassword,
});

export const changePasswordSchema = z
  .object({
    currentPassword: safePassword,
    newPassword: safePassword,
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });

export const avatarUploadSchema = z.object({
  image: z
    .string()
    .min(1, "Choose an image to upload.")
    .max(2_000_000, "Image is too large. Use a file under 1 MB."),
});

export function formatZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}
