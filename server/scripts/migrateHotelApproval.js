import "dotenv/config";
import mongoose from "mongoose";
import Hotel from "../models/Hotel.js";

const migrateHotelApproval = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI must be set to run the hotel approval migration.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    const result = await Hotel.updateMany(
        { status: { $exists: false } },
        { $set: { status: "approved" } }
    );

    console.log(`Marked ${result.modifiedCount} existing hotels as approved.`);
};

try {
    await migrateHotelApproval();
} catch (error) {
    console.error("Hotel approval migration failed:", error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
