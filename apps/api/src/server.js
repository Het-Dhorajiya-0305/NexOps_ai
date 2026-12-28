import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";

dotenv.config(
    {
        path: './.env'
    }
);

import dashBoardRoute from "./routes/dashBoardRoute.js";
const app=express();

app.use(helmet());
app.use(cors({
    origin:"http://localhost:3000",
}));
app.use(morgan("dev"));
app.use(express.json());

app.get('/',(req,res)=>{
    res.json({
        message:"Welcome to NexOps API",
        status:"Running"
    })
})

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "NexOps AI backend is healthy",
        timestamp: new Date()
    });
});
app.use("/api/dashboard",dashBoardRoute);

app.listen(process.env.PORT||3001,()=>{
    console.log(`Server is running on port ${process.env.PORT||3001}`);
})