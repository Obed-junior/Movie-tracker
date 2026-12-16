import { z } from "zod";
import { Request, Response, NextFunction } from "express";
const signinSchema = z.object({
   email: z.email("email must be a valid email address").trim().toLowerCase(),
   password: z.string().min(1, "password is required") 
});

export function validateSignin(req: Request, res: Response, next: NextFunction): void {
    const result = signinSchema.safeParse(req.body);

    if (!result.success) {
        const messages = result.error.issues.map((issue) => issue.message);
        res.status(400).json({message: messages[0], errors: messages})
        return;
    }

    req.body = result.data;
    next();
}