import express from "express";
import { approveHotel, getPendingHotels, rejectHotel } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const adminRouter = express.Router();

adminRouter.get("/hotels/pending", protect, requireAdmin, getPendingHotels);
adminRouter.patch("/hotels/:hotelId/approve", protect, requireAdmin, approveHotel);
adminRouter.patch("/hotels/:hotelId/reject", protect, requireAdmin, rejectHotel);

export default adminRouter;
