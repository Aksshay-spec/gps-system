//server/controllers/gpsController.js

import {
  searchPlaces,
  geocodeAddress,
  reverseGeocode,
  getRouteData,
} from "../services/gpsService.js";

// 🔍 Suggestions
export const search = async (req, res) => {
  try {
    const { q } = req.query;

    const data = await searchPlaces(q);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 📍 Geocode
export const geocode = async (req, res) => {
  try {
    const { address } = req.query;

    const data = await geocodeAddress(address);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 🔁 Reverse
export const reverse = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    const data = await reverseGeocode(lat, lng);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 🛣️ Route
export const route = async (req, res) => {
  try {
    const { start, end } = req.body;

    const data = await getRouteData(start, end);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
