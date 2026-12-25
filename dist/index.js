// src/index.ts
import express from "express";
import dotenv from "dotenv";

// src/utils/calculateDistance.ts
import { getPreciseDistance, convertDistance } from "geolib";
function calculateDistance(locationCoordinates, destinationCoordinates) {
  const distance = getPreciseDistance(
    { latitude: locationCoordinates.latitude, longitude: locationCoordinates.longitude },
    { latitude: destinationCoordinates.latitude, longitude: destinationCoordinates.longitude }
  );
  const distanceKm = convertDistance(distance, "km");
  return distanceKm;
}
var calculateDistance_default = calculateDistance;

// src/config/rates.ts
var rates = {
  bike: {
    basePay: 30,
    perKmRate: 10
  },
  car: {
    basePay: 50,
    perKmRate: 15
  },
  SUV: {
    basePay: 70,
    perKmRate: 20
  }
};
var rates_default = rates;

// src/utils/calculateFare.ts
function calculateFare(locationCoordinates, destinationCoordinates) {
  const distance = calculateDistance_default(locationCoordinates, destinationCoordinates);
  let fare = /* @__PURE__ */ new Map();
  for (const vehicle of Object.keys(rates_default)) {
    const basePay = rates_default[vehicle].basePay;
    const perKmRate = rates_default[vehicle].perKmRate;
    const price = Math.round(basePay + distance * perKmRate);
    fare.set(vehicle, price);
  }
  return fare;
}
var calculateFare_default = calculateFare;

// src/utils/generateRideId.ts
async function generateRideId(length) {
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklomnopqrstuvwxyz_-@#$&";
  let rideId = "";
  for (let i = 0; i < length; i++) {
    let pos = Math.floor(Math.random() * alpha.length);
    rideId = rideId + alpha[pos];
  }
  return rideId;
}
var generateRideId_default = generateRideId;

// src/utils/getCoordinates.ts
import axios from "axios";

// src/utils/locationNotFoundError.ts
var LocationNotFoundError = class extends Error {
  constructor(location) {
    super(`No coordinates found for location: ${location}`);
  }
};
var locationNotFoundError_default = LocationNotFoundError;

// src/utils/getCoordinates.ts
async function getCoordinates(location) {
  try {
    const locationResponse = await axios.get(`https://us1.locationiq.com/v1/search?key=${process.env.LOCATION_IQ_ACCESS_TOKEN}&q=${encodeURIComponent(location)}&format=json&`, { timeout: 8e3 });
    if (!Array.isArray(locationResponse.data) || locationResponse.data.length === 0) {
      throw new locationNotFoundError_default(location);
    }
    const { lat, lon } = locationResponse.data[0];
    const locationCoordinates = { latitude: parseFloat(lat), longitude: parseFloat(lon) };
    return locationCoordinates;
  } catch (error) {
    if (error instanceof locationNotFoundError_default) throw error;
    if (axios.isAxiosError(error) && error.response?.status === 404) throw new locationNotFoundError_default(location);
    throw new Error("Error in getCoordinates function: " + error.message);
  }
}
var getCoordinates_default = getCoordinates;

// src/utils/getRideCoordinates.ts
async function getRideCoordinates(location, destination) {
  try {
    const [locationCoordinates, destinationCoordinates] = await Promise.all([
      getCoordinates_default(location),
      getCoordinates_default(destination)
    ]);
    return { locationCoordinates, destinationCoordinates };
  } catch (error) {
    if (error instanceof locationNotFoundError_default) throw error;
    throw new Error("Error in getRideCoordinates function: " + error.message);
  }
}
var getRideCoordinates_default = getRideCoordinates;

// src/controllers/calculateFare.controller.ts
async function handleCalculateFare(req, res) {
  try {
    const { location, destination } = req.body ?? {};
    if (!location || !destination) {
      res.status(400).json({
        message: "location and destination are required!"
      });
      return;
    }
    const { locationCoordinates, destinationCoordinates } = await getRideCoordinates_default(location, destination);
    const fareDetails = Object.fromEntries(calculateFare_default(locationCoordinates, destinationCoordinates));
    const rideId = await generateRideId_default(30);
    res.status(200).json({ rideId, locationCoordinates, destinationCoordinates, fareDetails });
  } catch (error) {
    if (error instanceof locationNotFoundError_default) {
      res.status(404).json({
        message: error.message
      });
      return;
    }
    console.error("error in calculating fare: ", error.message);
    res.status(502).json({
      message: "Could not calculate fare!"
    });
  }
}
var calculateFare_controller_default = handleCalculateFare;

// src/index.ts
var app = express();
dotenv.config();
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Fare service is running!");
});
app.post("/calculate-fare", calculateFare_controller_default);
app.listen(Number(process.env.FARE_SERVICE_PORT) || 4004, () => {
  console.log("Fare service is running!");
});
