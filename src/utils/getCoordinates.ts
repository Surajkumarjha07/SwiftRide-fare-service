import axios from "axios";
import coord from "../types/coordinate.type.js";
import LocationNotFoundError from "./locationNotFoundError.js";

async function getCoordinates(location: string): Promise<coord> {
    try {
        const locationResponse = await axios.get(`https://us1.locationiq.com/v1/search?key=${process.env.LOCATION_IQ_ACCESS_TOKEN}&q=${encodeURIComponent(location)}&format=json&`, { timeout: 8000 })

        if (!Array.isArray(locationResponse.data) || locationResponse.data.length === 0) {
            throw new LocationNotFoundError(location);
        }

        const { lat, lon } = locationResponse.data[0];

        const locationCoordinates: coord = { latitude: parseFloat(lat), longitude: parseFloat(lon) };

        return locationCoordinates;

    } catch (error) {
        // LocationIQ answers 404 when it cannot geocode an address
        if (error instanceof LocationNotFoundError) throw error;
        if (axios.isAxiosError(error) && error.response?.status === 404) throw new LocationNotFoundError(location);

        throw new Error("Error in getCoordinates function: " + (error as Error).message);
    }
}

export default getCoordinates;
