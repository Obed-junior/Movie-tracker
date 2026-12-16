import { z } from "zod";
import { Request, Response, NextFunction } from "express";

const titleSchema = z.object({
   name: z.string("should have a valid name").trim().min(1, "movie name should be more reasonable")
   .max(140, "movie name should not be more than 140 characters"),
   type: z.enum(["movie", "show"], "type must be a movie or a show"),
   release_year: z.number("should have a release year").int().min(1888, "release_year should not be less than 1888")
   .max(2030, "release_year should not be over 2030")
});


export function validateTitle(req: Request, res: Response, next: NextFunction): void {
    const result = titleSchema.safeParse(req.body);

    if (!result.success) {
        const messages = result.error.issues.map((issue) => issue.message);
        res.status(400).json({message: messages[0], errors: messages})
        return;
    }
    req.body = result.data;
    next();
}