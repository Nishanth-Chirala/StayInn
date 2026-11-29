import { getAuth } from "@clerk/express";
import User from "../models/User.js";
import Hotel from "../models/Hotel.js";

export const protect = async (req, res, next) => {
    try {
        const auth = getAuth(req);
        const userId = auth?.userId;

        if (!userId) {
            return res.status(401).json({ success: false, message: "Not authenticated" });
        }

        let user = await User.findById(userId);
        if (!user) {
            user = await User.findOne({ clerkId: userId });
        }

        if (!user) {
            const claims = auth?.sessionClaims || {};
            const email = claims.email || `${userId}@clerk.local`;
            const username = claims.name || claims.first_name || `Clerk User ${userId.slice(-6)}`;
            const image = claims.picture || "https://placehold.co/100x100?text=User";

            user = await User.create({
                _id: userId,
                clerkId: userId,
                username,
                email,
                image,
                role: "user",
                recentSearchedCities: [],
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message || "Internal server error" });
    }
};

export const isPlatformAdmin = (user) => {
    const configuredAdmins = (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map(email => email.trim().toLowerCase())
        .filter(Boolean);

    return user?.role === "admin" || configuredAdmins.includes(user?.email?.trim().toLowerCase());
};

export const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    if (!isPlatformAdmin(req.user)) {
        return res.status(403).json({ success: false, message: "Admin access required" });
    }

    next();
};

export const requireHotelOwner = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    try {
        const approvedHotel = await Hotel.exists({ owner: req.user._id, status: "approved" });
        if (!approvedHotel) {
            return res.status(403).json({ success: false, message: "Approved hotel owner access required" });
        }

        next();
    } catch (error) {
        next(error);
    }
};
