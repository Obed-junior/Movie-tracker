import { Request, Response } from "express";
import { countTitles, createTitle, deleteTitle, findTitleByAll, findTitleById, getAllTitles, getTitlesPage, updateTitle } from "../models/titleModel";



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
        const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
        const limit = Math.min(50, Math.max(1, Math.floor(Number(req.query.limit) || 20)));
        const offset = (page - 1) * limit;

        const titles = getTitlesPage(limit, offset);
        const total = countTitles();

        res.status(200).json({
            titles,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        });
        return;
    } catch (error) {
        console.log("error:", error);
        res.status(500).json({message: "something went wrong fetching titles, try again"});
        return;
    }
    
}

export function titleById(req: Request, res: Response): void {
    try {
        if (!req.params || typeof req.params.id !== "string") {
        res.status(400).json({message: "INVALID_INPUT"});
        return;
        } 
        const id = Number(req.params.id);
        if (id < 1 || !Number.isInteger(id)) {
        res.status(400).json({message: "INVALID_INPUT"});
        return;
        } 
       
        const title = findTitleById(id);
        if (!title) {
            res.status(404).json({message: "Title does not exist"});
            return;
        }
        res.status(200).json(title);
    } catch (error) {
       console.log("error:", error);
       res.status(500).json({message: "something happened trying to get the title, please try again"});
       return;
    }
}

export function titleUpdating(req: Request, res: Response): void {
   try {
    const { name, type, release_year } = req.body;
    const created_by = req.user?.userId;
    if (!created_by || typeof  created_by !== "number") {
        res.status(401).json({message: "please sign in"})
        return;
    }
    if (!req.params || typeof req.params.id !== "string") {
      res.status(400).json({message: "INVALID_INPUT"});
      return;
    }
    const id = Number(req.params.id);
    if (id < 1 || !Number.isInteger(id)) {
        res.status(400).json({message: "INVALID_INPUT"});
        return;
    }
    
    const existingTitle = findTitleById(id);
    if (!existingTitle) {
        res.status(404).json({message: "Title does not exist"});
        return;
    }

    if (created_by !== existingTitle.created_by) {
        res.status(403).json({message: "Unable to edit"});
        return;
    }
    const editTitle = updateTitle(name, type, release_year, existingTitle.id, created_by);
    if (!editTitle) {
        res.status(400).json({message: "Unable to edit"});
        return;
    }
       res.status(200).json({message: "Title edited"});
   } catch (error) {
    //console.log("error:", error);

     if (
            error instanceof Error && 
            "code" in error && error.code === "SQLITE_CONSTRAINT_UNIQUE"
        ) {
            res.status(409).json({message: "This title already exists"})
            return;
        }
    res.status(500).json({message: "something went wrong trying to edit title, please try later"});
    return;
   }
}

export function removeTitle(req: Request, res: Response): void {
    try {
        if (!req.params.id) {
            res.status(400).json({message: "INVALID_INPUT"});
            return;
        }
       const id = Number(req.params.id);
       if (id < 1 || !Number.isInteger(id)) {
        res.status(400).json({message: "INVALID_INPUT"});
        return;
       }
       
       if (!req.user?.userId || typeof req.user.userId !== "number") {
        res.status(401).json({message: "Please sign in"});
        return;
       }
       const userId = req.user?.userId;
       const existingTitle = findTitleById(id)
       if (!existingTitle) {
        res.status(404).json({message: "Title not found"});
        return;
       }
        
       if (userId !== existingTitle.created_by) {
        res.status(403).json({message: "not allowed to delete this title"});
        return;
       }
       const success = deleteTitle(id, userId);
       if (!success) {
        res.status(500).json({message: "Something happened processing your request, please try again"});
        return;
       }
       res.status(200).json({message: "Title Deleted"});
       return;
    } catch (error) {
        console.log("error:", error);
        res.status(500).json({message: "Something happened, please try again later"});
        return;
    }
    
}