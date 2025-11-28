import Booking from "../models/booking.js";
import Service from "../models/service.js";
import { handleException } from "../utilities/handleException.js";

// 🔹 Create booking (only customer)
export const createBooking = async (req, res) => {
    try {
        const {
            serviceId,
            date,
            customerName,
            phone,
            address,
            note
        } = req.body;

        if (req.user.role !== "customer") {
            return res.status(403).send({ errorMessage: "Only customers can book services" });
        }

        const service = await Service.findById(serviceId);
        if (!service) {
            return res.status(404).send({ errorMessage: "Service not found" });
        }

        const booking = new Booking({
            customer: req.user.id,
            service: service._id,
            provider: service.provider,
            date,
            status: "pending",

            // ⭐ SAVE USER FORM DATA
            customerName,
            phone,
            address,
            note
        });

        await booking.save();

        return res.status(201).send(booking);

    } catch (error) {
        console.log("Booking Error:", error);
        return res.status(500).send({ errorMessage: "Booking failed" });
    }
};


// 🔹 Get bookings (customer → their bookings, provider → bookings for their services)
export const getBookings = async (req, res) => {
    try {
        let bookings;

        if (req.user.role === "customer") {
            bookings = await Booking.find({ customer: req.user.id })
                .populate("service", "title price")
                .populate("provider", "name email");
        } else if (req.user.role === "provider") {
            bookings = await Booking.find({ provider: req.user.id })
                .populate("service", "title price")
                .populate("customer", "name email");
        } else {
            return res.status(403).send({ errorMessage: "Not authorized" });
        }

        return res.status(200).send(bookings);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Update booking status (only provider can accept/reject/complete)
export const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) return res.status(404).send({ errorMessage: "Booking not found" });

        if (req.user.role !== "provider" || booking.provider.toString() !== req.user.id) {
            return res.status(403).send({ errorMessage: "Not authorized to update this booking" });
        }

        booking.status = status;
        await booking.save();

        return res.status(200).send(booking);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Get all bookings for a specific service (provider only)
export const getBookingsForService = async (req, res) => {
    try {
        const serviceId = req.params.id;

        if (req.user.role !== "provider") {
            return res.status(403).send({ errorMessage: "Access denied. Providers only." });
        }

        const service = await Service.findById(serviceId);
        if (!service) {
            return res.status(404).send({ errorMessage: "Service not found" });
        }

        if (service.provider.toString() !== req.user.id.toString()) {
            return res.status(403).send({ errorMessage: "Not authorized" });
        }

        const bookings = await Booking.find({ service: serviceId })
            .populate("customer", "name email")
            .populate("service", "title description price category")
            .sort({ createdAt: -1 });

        return res.status(200).send(bookings);

    } catch (error) {
        console.log(error);
        return res.status(500).send({ errorMessage: "Failed to fetch bookings" });
    }
};
