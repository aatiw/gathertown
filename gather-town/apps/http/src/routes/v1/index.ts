import {Router} from "express";
import { userRouter } from "./user.js";
import { spaceRouter } from "./space.js";
import { adminRouter } from "./admin.js";
import { SigninSchema, SignupSchema } from "../../types/index.js";
import client from "@repo/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_PASSWORD } from "../../config.js";

export const routers: Router = Router();

routers.post("/signup",async (req,res) => {
    const parsedData = SignupSchema.parse(req.body);

    if(!parsedData){
        res.status(403).json({Message: "Validation failed"});
        return
    }

    const hashedPassword = await bcrypt.hash(parsedData.password, 10)

    try {
        const user = await client.user.create({
        data: {
            username: parsedData.username,
            password: hashedPassword,
            role: parsedData.type=== "Admin" ? "Admin" : "User"
        }
    })

    res.json({
        userId: user.id
    })
    } catch (error) {
        console.log("erroer thrown");
        console.log(error);
        res.status(400).json({message: "user already exists"})
    }
})

routers.post("/signin",async (req,res) => {
    const parsedData = SigninSchema.parse(req.body);
    if(!parsedData){
        res.status(403).json({message:"validation failed"});
        return
    }

    try {
        const user = await client.user.findUnique({
            where: {
                username: parsedData.username
            }
        })
        if(!user){
            res.status(403).json({message: "user not found"});
            return
        }
        const isValid = bcrypt.compare(parsedData.password, user?.password);
        if(!isValid){
            res.status(403).json({message:"invalid password"})
            return
        }

        const token = jwt.sign({
            userId: user.id,
            role: user.role
        }, JWT_PASSWORD);

        res.json({
            token
        })
    } catch (error) {
        res.status(400).json({message: "error in signin"})
    }
})

routers.get("/elements",(req,res) => {
    
})

routers.get("/avatars",(req,res) => {
    
})

routers.use("/user", userRouter);
routers.use("/space", spaceRouter);
routers.use("/admin", adminRouter);