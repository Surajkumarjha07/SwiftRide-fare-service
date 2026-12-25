class LocationNotFoundError extends Error {
    constructor(location: string) {
        super(`No coordinates found for location: ${location}`);
    }
}

export default LocationNotFoundError;
