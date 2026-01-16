import express from "express";
import { protect } from "../middleware/auth.js"; 
import { addCar, changeRoleToOwner, deleteCar, getDashboardData, getOwnerCars, toggleCarAvailability, updateUserImage } from "../controllers/ownerController.js"; 
import upload from "../middleware/multer.js"
import { ownerOnly } from "../middleware/ownerOnly.js";
const ownerRouter = express.Router();



// Example usage:
ownerRouter.post("/change-role", protect, ownerOnly, changeRoleToOwner);
ownerRouter.post("/add-car", upload.single("image"), protect, ownerOnly, addCar);
ownerRouter.get("/cars", protect, ownerOnly, getOwnerCars);
ownerRouter.post("/toggle-car", protect, ownerOnly, toggleCarAvailability);
ownerRouter.post("/delete-car", protect, ownerOnly, deleteCar);
ownerRouter.get("/dashboard", protect, ownerOnly, getDashboardData);
ownerRouter.post("/update-image", upload.single("image"), protect, ownerOnly, updateUserImage);






export default ownerRouter;
