import mongoose from "mongoose";
import FriendRequest from "../models/friendRequest.js";
import User from "../models/user.js";
import { HttpError } from "../lib/httpError.js";
import { cached, cacheDel, keys } from "../lib/cache.js";
import { friendRequestsTotal } from "../lib/metrics.js";

// Only the fields the UI shows. Never the password or the friends list.
const PUBLIC_PROFILE = "fullName profilePic nativeLanguage learningLanguage location bio";
const CARD_PROFILE = "fullName profilePic nativeLanguage learningLanguage";

const RECS_TTL = 60;
const FRIENDS_TTL = 300;
const DEFAULT_PAGE = 50;
const MAX_PAGE = 100;

// GET /api/users?limit=50&cursor=<lastUserId>
// Still returns a plain array; pass the last item's _id as `cursor` for the next page.
export async function getRecommendationUsers(req, res) {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || DEFAULT_PAGE, 1), MAX_PAGE);
    const cursor = mongoose.isValidObjectId(req.query.cursor) ? req.query.cursor : null;

    const query = () => {
        const filter = {
            _id: { $nin: [req.user._id, ...(req.user.friends ?? [])] },
            isOnBoarded: true,
        };
        if (cursor) filter._id.$lt = new mongoose.Types.ObjectId(cursor);
        return User.find(filter).select(PUBLIC_PROFILE).sort({ _id: -1 }).limit(limit).lean();
    };

    // Only the default first page is cached; that's what the home screen loads.
    const users =
        !cursor && limit === DEFAULT_PAGE ? await cached(keys.recommendations(req.user.id), RECS_TTL, query) : await query();

    res.status(200).json(users);
}

export async function getMyFriends(req, res) {
    const friends = await cached(keys.friends(req.user.id), FRIENDS_TTL, async () => {
        const user = await User.findById(req.user._id).select("friends").populate("friends", CARD_PROFILE).lean();
        return user?.friends ?? [];
    });
    res.status(200).json(friends);
}

export async function sendFriendRequest(req, res) {
    const myId = req.user.id;
    const { id: recipientId } = req.params;

    if (myId === recipientId) throw new HttpError(400, "You cant send friend request to yourself");

    const recipient = await User.findById(recipientId).select("friends").lean();
    if (!recipient) throw new HttpError(404, "Recipient not found !");

    if (recipient.friends.some((f) => String(f) === myId)) {
        throw new HttpError(400, "you are already friends with this user");
    }

    const existingRequest = await FriendRequest.exists({
        $or: [
            { sender: myId, recipient: recipientId },
            { sender: recipientId, recipient: myId },
        ],
    });
    if (existingRequest) throw new HttpError(400, "A friend request already exists between you and this user");

    let friendRequest;
    try {
        friendRequest = await FriendRequest.create({ sender: myId, recipient: recipientId });
    } catch (err) {
        if (err.code === 11000) throw new HttpError(400, "A friend request already exists between you and this user");
        throw err;
    }

    friendRequestsTotal.inc({ event: "sent" });
    res.status(201).json(friendRequest);
}

export async function acceptFriendRequest(req, res) {
    const friendRequest = await FriendRequest.findById(req.params.id).lean();
    if (!friendRequest) throw new HttpError(404, "Friend request not found");

    if (String(friendRequest.recipient) !== req.user.id) {
        throw new HttpError(403, "You are not authorized to accept this request");
    }
    if (friendRequest.status !== "pending") throw new HttpError(400, "Friend request already accepted");

    const { sender, recipient } = friendRequest;

    // Add the friendship first. $addToSet is idempotent, so a retry or a
    // concurrent double-accept can never create duplicates, and if the
    // process dies before the status update the request simply stays
    // pending and can be accepted again. No transaction (or replica set) needed.
    await User.bulkWrite([
        { updateOne: { filter: { _id: sender }, update: { $addToSet: { friends: recipient } } } },
        { updateOne: { filter: { _id: recipient }, update: { $addToSet: { friends: sender } } } },
    ]);
    await FriendRequest.updateOne({ _id: friendRequest._id, status: "pending" }, { status: "accepted" });

    await cacheDel(
        ...[sender, recipient].flatMap((id) => [keys.authUser(id), keys.friends(id), keys.recommendations(id)])
    );

    friendRequestsTotal.inc({ event: "accepted" });
    res.status(200).json({ message: "Friend request accepted" });
}

export async function getFriendRequests(req, res) {
    const [incomingReqs, acceptedReqs] = await Promise.all([
        FriendRequest.find({ recipient: req.user._id, status: "pending" }).populate("sender", CARD_PROFILE).lean(),
        FriendRequest.find({ sender: req.user._id, status: "accepted" })
            .populate("recipient", "fullName profilePic")
            .lean(),
    ]);
    res.status(200).json({ incomingReqs, acceptedReqs });
}

export async function getOutgoingFriendReqs(req, res) {
    const outgoingRequests = await FriendRequest.find({ sender: req.user._id, status: "pending" })
        .populate("recipient", CARD_PROFILE)
        .lean();
    res.status(200).json(outgoingRequests);
}
