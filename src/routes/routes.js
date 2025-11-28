import express from "express";
import { registerUser, loginUser } from "../controllers/auth.js";
import validateToken from "../middlewares/validateToken.js";
import { createService, getServices, getServiceById, updateService, deleteService, getMyServices } from "../controllers/service.js";
import { createBooking, getBookings, updateBookingStatus, getBookingsForService } from "../controllers/booking.js";

const router = express.Router();

// 🔹 Authentication
router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);

// 🔹 Services (only providers can create/update/delete)
router.post("/services", validateToken, createService);
router.get("/services", getServices);
router.get("/services/my-services", validateToken, getMyServices); // ✅ must come BEFORE /:id
router.get("/services/:id", getServiceById);
router.put("/services/:id", validateToken, updateService);
router.delete("/services/:id", validateToken, deleteService);

// 🔹 Bookings (customers book services)
router.post("/bookings", validateToken, createBooking);
router.get("/bookings", validateToken, getBookings);  // bookings for customer/provider
router.put("/bookings/:id/status", validateToken, updateBookingStatus);
router.get("/services/:id/bookings", validateToken, getBookingsForService);

export default router;
