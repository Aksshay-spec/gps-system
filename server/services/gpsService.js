//server/services/gpsService.js

import axios from "axios";

// 🌍 Geocoding (Address → Coordinates)
export const geocodeAddress = async (address) => {
  try {
    const url = "https://nominatim.openstreetmap.org/search";

    const response = await axios.get(url, {
      params: {
        q: address,
        format: "jsonv2",
        limit: 1,
      },

      headers: {
        "User-Agent": "gps-system/1.0",
        "Accept-Language": "en",
      },

      timeout: 10000,
    });

    const data = response.data;

    if (!data || data.length === 0) {
      throw new Error("Location not found");
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
      displayName: data[0].display_name,
    };
  } catch (error) {
    console.error(
      "❌ GEOCODE ERROR:",
      error.response?.data || error.message
    );

    throw new Error("Failed to geocode location");
  }
};

// 🔁 Reverse Geocoding
export const reverseGeocode = async (lat, lng) => {
  try {
    const url = "https://nominatim.openstreetmap.org/reverse";

    const response = await axios.get(url, {
      params: {
        lat,
        lon: lng,
        format: "jsonv2",
      },

      headers: {
        "User-Agent": "gps-system/1.0",
        "Accept-Language": "en",
      },

      timeout: 10000,
    });

    return response.data;
  } catch (error) {
    console.error(
      "❌ REVERSE GEOCODE ERROR:",
      error.response?.data || error.message
    );

    throw new Error("Failed reverse geocoding");
  }
};

// 🛣️ Route API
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

        timeout: 15000,
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "❌ ROUTE ERROR:",
      error.response?.data || error.message
    );

    throw new Error("Failed to fetch route");
  }
};