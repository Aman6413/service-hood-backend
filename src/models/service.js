import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },   // e.g. "Plumber", "Electrician"
    description: { type: String, trim: true },             // short description of service
    price: { type: Number, required: true },               // base price for service
    category: { type: String, trim: true },                // e.g. "Home Repair", "Salon"
    provider: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },                                                     // link to service provider
}, { timestamps: true });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
