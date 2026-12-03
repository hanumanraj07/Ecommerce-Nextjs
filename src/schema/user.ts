import { z } from "zod";

export const userSchema = z.object({
	name: z
		.string({ error: "Name should be a string" })
		.trim()
		.min(1, "Name is required")
		.max(80),
	email: z
		.string({ error: "Email should be a string" })
		.trim()
		.email("Invalid email address")
		.max(254)
		.transform((email) => email.toLowerCase()),
	password: z
		.string({ error: "Password should be a string" })
		.min(8, "Password must be at least 8 characters")
		.max(128),
});

export const loginSchema = z.object({
		email: z
			.string({ error: "Email should be a string" })
			.trim()
			.email("Invalid email address")
			.max(254)
			.transform((email) => email.toLowerCase()),
		password: z
			.string({ error: "Password should be a string" })
			.min(1, "Password is required")
			.max(128),
});

export const signupSchema = userSchema
	.extend({
		confirmPassword: z.string(),
		terms: z.boolean().refine((value) => value, {
			message: "You must accept the terms and conditions",
		}),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});
