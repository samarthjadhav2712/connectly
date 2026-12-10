import { z } from "zod";
import mongoose from "mongoose";
import { HttpError } from "../lib/httpError.js";

// Validates and replaces req.body / req.params with the parsed values.
// Because every field is checked to be a plain string, objects like
// { "$gt": "" } can never reach a Mongo query.
export const validate = (schemas) => (req, res, next) => {
    for (const part of ["params", "body"]) {
        if (!schemas[part]) continue;
        const result = schemas[part].safeParse(req[part] ?? {});
        if (!result.success) {
            const first = result.error.issues[0];
            return next(new HttpError(400, first?.message || "Invalid request"));
        }
        req[part] = result.data;
    }
    next();
};

const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), "Invalid id");
const email = z.string({ error: "Email is required" }).trim().max(254).email("Invalid email format");
const text = (label, max) =>
    z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const schemas = {
    idParam: { params: z.object({ id: objectId }) },

    signup: {
        body: z.object({
            fullName: text("Full name", 80),
            email,
            password: z
                .string({ error: "Password is required" })
                .min(6, "Password must be at least 6 characters long")
                .max(128, "Password is too long"),
        }),
    },

    login: {
        body: z.object({
            email,
            password: z.string({ error: "Password is required" }).min(1, "Password is required").max(128),
        }),
    },

    onboarding: {
        body: z.object({
            fullName: text("Full name", 80),
            bio: text("Bio", 500),
            nativeLanguage: text("Native language", 40),
            learningLanguage: text("Learning language", 40),
            location: text("Location", 100),
            profilePic: z.string().trim().url("Invalid profile picture URL").max(500).optional().or(z.literal("")),
        }),
    },
};
