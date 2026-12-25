import express, { Request, Response } from "express";
import dotenv from "dotenv";
import handleCalculateFare from "./controllers/calculateFare.controller.js";

const app = express();
dotenv.config();

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
    res.send("Fare service is running!");
});

// internal route, called by user-service
app.post("/calculate-fare", handleCalculateFare);

app.listen(Number(process.env.FARE_SERVICE_PORT) || 4004, () => {
    console.log("Fare service is running!");
});
