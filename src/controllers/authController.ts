/// <reference path="../types/express.d.ts" />
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import { Request, Response } from "express";
import { createUser, findUserByEmail, findUserByUsername } from "../models/userModel";


export async function signUp(req: Request, res: Response): Promise<void> {
      try {
            const { email, username, password } = req.body;

            const existingUser = findUserByEmail(email);
            if (existingUser) {
            res.status(409).json({message: "Email already in use, try logging instead"});
            return;
            }
            
            const existingUsername = findUserByUsername(username);
            if (existingUsername) {
                  res.status(409).json({message: "Username already in use, try another"});
                  return;
            }
            const hashedPassword: string = await bcrypt.hash(password, 10);
            const newUserId = createUser(email, username, hashedPassword);

            res.status(201).json({message: "User created successfully", id: newUserId});
      } catch (error) {
          console.error("Signup error:", error);
          res.status(500).json({message: "Something went wrong during signup"});
      }
 
};

export async function login(req: Request, res: Response): Promise<void> {
      try {
         const { email, password } = req.body;
      
      const existingUser = findUserByEmail(email);
      if (!existingUser)  {
            res.status(401).json({message: "Invalid email or password"});
            return;
      }
       
      const existingPassword: boolean = await bcrypt.compare(password, existingUser.password);
       if (!existingPassword) {
            res.status(401).json({message: "Invalid email or password"});
            return;
       }
       //{userId: number, userEmail: string, userName: string}
     const userPayload = {
        userId: existingUser.id,
        userEmail: existingUser.email,
        userName: existingUser.username
     };
      const accessTokenSecret =  process.env.ACCESS_TOKEN_SECRET;
      const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
      if (!accessTokenSecret) {
            throw new Error("ACCESS_SECRET is not defined in environment variables");
      }

      if (!refreshTokenSecret) {
            throw new Error("REFRESH_SECRET is not defined in environment variables");
      }

      const access_token = jwt.sign(userPayload, accessTokenSecret, {expiresIn: "15m"});
      const refresh_token = jwt.sign(userPayload, refreshTokenSecret, {expiresIn: "7d"});
       
      res.cookie("access_token", access_token, {
            httpOnly: true,
            maxAge: 15 * 60 * 1000,
            //secure: true,
            //signed: true,
            sameSite: true
      });
      res.cookie("refresh_token", refresh_token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            //secure: true,
            //signed: true,
            sameSite: true
      });
      res.status(200).json({message: "Login successful", userId: userPayload.userId});
      } catch (error) {
            console.log("login error:", error);
            res.status(500)
            .json({message: "something went wrong during login"});
      }    
}


export function getMe(req: Request, res: Response): void {
      if (!req.user) {
            res.status(401).json({message: "Try logging in"});
            return;
      }
   const userName = req.user.userName;
   
   const existingUser = findUserByUsername(userName);
   if (!existingUser) {
      res.status(404).json({message: "Invalid username"});
      return;
   }
   res.status(200).json({ userId: existingUser.id, userEmail: existingUser.email, userName: existingUser.username})
}


export function verifyRefreshToken(req: Request, res: Response): void {
      const { refresh_token } = req.cookies;
      const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
      const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
      if (typeof refresh_token !== "string") {
            res.status(401).json({message: "Invalid Token"});
            return;
      }
      if (typeof refreshTokenSecret !== "string" || typeof accessTokenSecret !== "string") {
            res.status(401).json({message: "Invalid Token"});
            return;
      }
      jwt.verify(refresh_token, refreshTokenSecret, (err, decoded) => {
         if (err) {
            res.status(401).json({message: "Invalid Token"});
            return;
         }

         if (!decoded || typeof decoded !== "object") {
            res.status(401).json({message: "Invalid Token"});
            return;
         }
          
         const userPayload: {userId: number, userEmail: string, userName: string} = {
            userId: decoded.userId,
            userEmail: decoded.userEmail,
            userName: decoded.userName
         }

         const access_token = jwt.sign(userPayload, accessTokenSecret, {expiresIn: "15m"});
         res.cookie("access_token", access_token, {
            httpOnly: true,
            sameSite: true,
            maxAge: 15 * 60 * 1000
         });
         res.status(200).json({message: "ACCESS_TOKEN refreshed"})
      });
}