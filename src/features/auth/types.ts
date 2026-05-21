import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Valid email required"),
  password: z.string().min(1, "Password is required").min(8, "Minimum 8 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(100),
    email: z.string().min(1, "Email is required").email("Valid email required"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Minimum 8 characters")
      .regex(/[A-Z]/, "At least one uppercase letter required")
      .regex(/[0-9]/, "At least one digit required"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;

export type RegisterFormData = z.infer<typeof registerSchema>;

export interface RegisterInput {
  email: string;
  password: string;
  full_name?: string;
}

export type UserRole = "OWNER" | "ADMIN" | "MEMBER";

export interface User {
  id: string;
  email: string;
  name?: string | null;
  role?: UserRole;
}

export interface UserFull {
  id: string;
  email: string;
  full_name: string;
  email_verified: boolean;
  is_active: boolean;
  phone_number: string | null;
  whatsapp_number: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}
