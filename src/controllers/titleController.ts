import { Request, Response } from "express";
import { createTitle, findTitleByAll, getAllTitles } from "../models/titleModel";

export function titleCreating(req: Request, res: Response): void {
    try {
        const { name, type, release_year } = req.body;
        const userId = req.user?.userId;
        if (!userId) {
            res.status(401).json({message: "please sign in"})
            return;
        }

        const existingTitle = findTitleByAll(name, type, release_year);
        if (existingTitle) {
            res.status(409).json({message: "Same Title already exists, try another"});
            return;
        }

        const newTitle = createTitle(name, type, release_year, userId);
        if (!newTitle) {
            res.status(400).json({message: "Something happened during creation of the title"});
            return;
        }
        res.status(201).json({message: "Title created"});
    } catch (error) {
        console.log("error:", error);

        if (
            error instanceof Error && 
            "code" in error && error.code === "SQLITE_CONSTRAINT_UNIQUE"
        ) {
            res.status(409).json({message: "This title already exists"})
            return;
        }
        res.status(500).json({message: "Something went wrong, please try again later"})
    }   
} 

export function getTitles(req: Request, res: Response): void {
    try {
        const titles = getAllTitles();
        res.status(200).json(titles);
        return;
    } catch (error) {
        console.log("error:", error);
        res.status(500).json({message: "something went wrong fetching titles, try again"});
        return;
    }
    
}