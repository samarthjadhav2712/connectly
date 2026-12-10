import express from "express";
import { protectedRoute } from "../middleware/authMiddleware.js";
import {
    getRecommendationUsers,
    getMyFriends,
    sendFriendRequest,
    acceptFriendRequest,
    getFriendRequests,
    getOutgoingFriendReqs,
} from "../controllers/userController.js";
import { validate, schemas } from "../middleware/validate.js";
import { friendRequestLimiter } from "../middleware/rateLimit.js";
import { asyncHandler } from "../lib/httpError.js";

const router = express.Router();

router.use(protectedRoute);

router.get("/", asyncHandler(getRecommendationUsers));
router.get("/friends", asyncHandler(getMyFriends));

router.post("/friend-request/:id", friendRequestLimiter, validate(schemas.idParam), asyncHandler(sendFriendRequest));
router.put("/friend-request/:id/accept", validate(schemas.idParam), asyncHandler(acceptFriendRequest));
router.get("/friend-requests", asyncHandler(getFriendRequests));
router.get("/outgoing-friend-requests", asyncHandler(getOutgoingFriendReqs));

export default router;
