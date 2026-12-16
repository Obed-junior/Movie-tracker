import { z }  from "zod";
import { Request, Response, NextFunction } from "express";

const signupSchema = z.object({
    email: z.email("must be a valid email address").trim().toLowerCase(),
    username: z.string().trim().min(3, "username must at least 3 characters")
    .max(20, "username must be at most 20 characters").regex(/^[a-zA-Z0-9_]+$/, "username can only contain letters, numbers and underscores"),
    password: z.string().min(8, "password must be at least 8 characters")
    .max(72, "password must be at most 72 characters")
    .regex(/[A-Z]/, "password must contain at least one uppercase letter")
    .regex(/[0-9]/, "passoword must contain at least one number"),
});

export function validateSignup(req: Request, res: Response, next: NextFunction): void {
    const result = signupSchema.safeParse(req.body);
   
    if (!result.success) {
        const messages = result.error.issues.map((issue) => issue.message);
        res.status(400).json({message: messages[0], errors: messages});
        return;
    }

    req.body = result.data;
    next();
}