//server/services/gpsService.js

import axios from "axios";

const HEADERS = {
  "User-Agent": "gps-system/1.0",
  "Accept-Language": "en",
};

// 🌍 Search Suggestions
export const searchPlaces = async (query) => {
  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: query,
          format: "jsonv2",
          limit: 5,
        },

        headers: HEADERS,
      }
    );

    return response.data;
  } catch (error) {
    console.error(error.message);

    throw new Error("Place search failed");
  }
};

// 🌍 Geocode
export const geocodeAddress = async (address) => {
  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: address,
          format: "jsonv2",
          limit: 1,
        },

        headers: HEADERS,
      }
    );

    const data = response.data;

    if (!data.length) {
      throw new Error("Location not found");
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
      displayName: data[0].display_name,
    };
  } catch (error) {
    throw new Error("Geocode failed");
  }
};

// 🔁 Reverse
export const reverseGeocode = async (lat, lng) => {
  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          lat,
          lon: lng,
          format: "jsonv2",
        },

        headers: HEADERS,
      }
    );

    return response.data;
  } catch (error) {
    throw new Error("Reverse geocode failed");
  }
};

// 🛣️ Route
export const getRouteData = async (start, end) => {
  try {
    const response = await axios.post(
      "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
      {
        coordinates: [start, end],
      },
      {
        headers: {
          Authorization: process.env.ORS_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(error.response?.data);

    throw new Error("Route fetch failed");
  }
};