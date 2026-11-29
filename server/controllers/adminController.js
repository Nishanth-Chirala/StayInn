import Hotel from "../models/Hotel.js";

export const getPendingHotels = async (req, res) => {
    try {
        const hotels = await Hotel.find({ status: "pending" })
            .populate("owner", "username email")
            .sort({ createdAt: 1 });

        return res.json({ success: true, hotels });
    } catch (error) {
        console.error("Failed to fetch pending hotels:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch pending hotels." });
    }
};

const reviewPendingHotel = async (req, res, status) => {
    try {
        const hotel = await Hotel.findOneAndUpdate(
            { _id: req.params.hotelId, status: "pending" },
            { $set: { status } },
            { new: true, runValidators: true }
        );

        if (!hotel) {
            return res.status(404).json({ success: false, message: "Pending hotel application not found." });
        }

        return res.json({
            success: true,
            message: status === "approved" ? "Hotel approved." : "Hotel application rejected.",
            hotel,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "Invalid hotel ID." });
        }

        console.error("Failed to review hotel application:", error);
        return res.status(500).json({ success: false, message: "Failed to review hotel application." });
    }
};

export const approveHotel = (req, res) => reviewPendingHotel(req, res, "approved");

export const rejectHotel = (req, res) => reviewPendingHotel(req, res, "rejected");
