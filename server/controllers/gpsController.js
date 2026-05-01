//server/controllers/gpsController.js
import {
  geocodeAddress,
  reverseGeocode,
  getRouteData,
} from "../services/gpsService.js";

// 📍 Address → LatLng
export const geocode = async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const data = await geocodeAddress(address);

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔁 LatLng → Address
export const reverse = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "lat & lng required" });
    }

    const data = await reverseGeocode(lat, lng);

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🛣️ Route API
export const route = async (req, res) => {
  try {
    const { start, end } = req.body;

    if (!start || !end) {
      return res.status(400).json({
        message: "Start and End coordinates required",
      });
    }

    const data = await getRouteData(start, end);

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};