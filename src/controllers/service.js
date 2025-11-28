import Service from "../models/service.js";
import { handleException } from "../utilities/handleException.js";

// 🔹 Create a new service (only provider)
export const createService = async (req, res) => {
    try {
        const { title, description, price, category } = req.body;

        // ensure only providers can create services
        if (req.user.role !== "provider") {
            return res.status(403).send({ errorMessage: "Only providers can create services" });
        }

        const service = new Service({
            title,
            description,
            price,
            category,
            provider: req.user.id,
        });

        await service.save();
        return res.status(201).send(service);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Get all services
export const getServices = async (req, res) => {
    try {
        const services = await Service.find().populate("provider", "name email");
        return res.status(200).send(services);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Get service by ID
export const getServiceById = async (req, res) => {
    try {
        const id = req.params.id;
        const service = await Service.findById(id).populate("provider", "name email");
        if (!service) return res.status(404).send({ errorMessage: "Service not found" });
        return res.status(200).send(service);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Update service (only provider who owns it)
export const updateService = async (req, res) => {
    try {
        const id = req.params.id;
        const service = await Service.findById(id);

        if (!service) return res.status(404).send({ errorMessage: "Service not found" });
        if (service.provider.toString() !== req.user.id) {
            return res.status(403).send({ errorMessage: "Not authorized to update this service" });
        }

        Object.assign(service, req.body);
        await service.save();

        return res.status(200).send(service);
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Delete service (only provider who owns it)
export const deleteService = async (req, res) => {
    try {
        const id = req.params.id;
        const service = await Service.findById(id);

        if (!service) return res.status(404).send({ errorMessage: "Service not found" });
        if (service.provider.toString() !== req.user.id) {
            return res.status(403).send({ errorMessage: "Not authorized to delete this service" });
        }

        await service.deleteOne();
        return res.status(200).send({ message: "Service deleted successfully" });
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        }
        return res.status(status).send({ errorMessage });
    }
};

// 🔹 Get services created by logged-in provider
export const getMyServices = async (req, res) => {
    try {
        console.log("🟢 getMyServices called by:", req.user.id, req.user.role);

        if (req.user.role !== "provider") {
            return res.status(403).send({ errorMessage: "Access denied. Providers only." });
        }

        const services = await Service.find({ provider: req.user.id }).populate("provider", "name email");
        console.log("🔹 Found services:", services.length);
        return res.status(200).send(services);
    } catch (error) {
        console.error("Error fetching provider services:", error);
        res.status(500).send({ errorMessage: "Failed to fetch provider services" });
    }
};
