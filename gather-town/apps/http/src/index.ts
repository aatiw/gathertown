import express from "express";
import { routers } from "./routes/v1/index.js";
import client from "@repo/db"

const app = express();
app.use(express.json())

app.use("/api/v1", routers);

app.listen(3009,() => {
    console.log("listing on port 3009");
});