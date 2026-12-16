/// <reference path="../types/express.d.ts" />
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export function verifyToken(req: Request, res: Response, next: NextFunction): void {
    const { access_token } = req.cookies;

    const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
    if (!accessTokenSecret) {
        throw new Error("ACCESS_TOKEN is not defined in environment variable")
    }
    if (typeof access_token !== "string") {
        res.status(401).json({message: "Invalid ACCESS_TOKEN"});
        return;
    }
     jwt.verify(access_token, accessTokenSecret, (err, decoded) => {
       if (err) {
        res.status(401).json({message: "Invalid ACCESS_TOKEN"});
        return;
       }
       if (!decoded || typeof decoded === "string") {
           res.status(401).json({message: "Invalid ACCESS_TOKEN"});
           return;
       }
       req.user = {
        userId: decoded.userId,
        userEmail: decoded.userEmail,
        userName: decoded.userName
       }
       next();
    });
    
}