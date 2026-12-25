import { Request, Response } from "express";
import calculateFare from "../utils/calculateFare.js";
import generateRideId from "../utils/generateRideId.js";
import getRideCoordinates from "../utils/getRideCoordinates.js";
import LocationNotFoundError from "../utils/locationNotFoundError.js";

async function handleCalculateFare(req: Request, res: Response) {
    try {
        const { location, destination } = req.body ?? {};

        if (!location || !destination) {
            res.status(400).json({
                message: "location and destination are required!"
            });
            return;
        }

        const { locationCoordinates, destinationCoordinates } = await getRideCoordinates(location, destination);
        const fareDetails = Object.fromEntries(calculateFare(locationCoordinates, destinationCoordinates));
        const rideId = await generateRideId(30);

        res.status(200).json({ rideId, locationCoordinates, destinationCoordinates, fareDetails });
    } catch (error) {
        if (error instanceof LocationNotFoundError) {
            res.status(404).json({
                message: error.message
            });
            return;
        }

        console.error("error in calculating fare: ", (error as Error).message);
        res.status(502).json({
            message: "Could not calculate fare!"
        });
    }
}

export default handleCalculateFare;
