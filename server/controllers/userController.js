import Hotel from "../models/Hotel.js";
import { isPlatformAdmin } from "../middleware/authMiddleware.js";

// Get /api/user/
export const getUserData = async (req, res) => {
    try {
        const approvedHotel = await Hotel.exists({ owner: req.user._id, status: "approved" });
        const recentSearchedCities = req.user.recentSearchedCities;
        res.json({
            success: true,
            role: req.user.role,
            isOwner: Boolean(approvedHotel),
            isAdmin: isPlatformAdmin(req.user),
            recentSearchedCities,
        });
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}

// Function Store User Recent Searched Cities into database (2nd controller)
export const storeRecentSearchedCities = async (req, res) => {
    try {
        // middleware ( to add user data in the request body )
        const {recentSearchedCities} = req.body
        // Getting user 
        const user = await req.user

        // Checking search history length
        if(user.recentSearchedCities.length < 3) {
            user.recentSearchedCities.push(recentSearchedCities)
        } else {
            user.recentSearchedCities.shift();
            user.recentSearchedCities.push(recentSearchedCities)
        }

        // Updating data into database
        await user.save();
        res.json({ success: true, message: "City added" })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}