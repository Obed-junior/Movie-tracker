import express from "express";
import authRoutes from "./routes/authRoutes";
import cookieParser from "cookie-parser";
import  { configDotenv } from "dotenv";
configDotenv();
const app = express();



app.use(express.json());
app.use(cookieParser());



app.use("/auth", authRoutes);

const PORT  = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));