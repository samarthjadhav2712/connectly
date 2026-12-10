import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { upsertStreamUser } from "../lib/stream.js";
import { config } from "../config/env.js";
import { HttpError } from "../lib/httpError.js";
import { cacheDel, keys } from "../lib/cache.js";
import { revokeToken } from "../middleware/authMiddleware.js";
import { signupsTotal } from "../lib/metrics.js";

const SESSION_DAYS = 7;

const cookieOptions = () => ({
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
});

function startSession(res, userId) {
    const token = jwt.sign({ userId }, config.JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` });
    res.cookie("jwt", token, cookieOptions());
}

export async function login(req, res) {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    // Same answer for unknown email and wrong password, so the endpoint
    // can't be used to find out which emails have accounts.
    if (!user || !(await user.matchPassword(password))) {
        throw new HttpError(401, "Invalid email or password");
    }

    startSession(res, user._id);
    res.status(200).json({ message: "success", user });
}

export async function signup(req, res) {
    const { fullName, email, password } = req.body;

    if (await User.exists({ email })) {
        throw new HttpError(400, "User already exists with this email");
    }

    const randomId = Math.floor(Math.random() * 100) + 1;
    let newUser;
    try {
        newUser = await User.create({
            fullName,
            email,
            password,
            profilePic: `https://avatar.iran.liara.run/public/${randomId}`,
        });
    } catch (err) {
        // Two sign-ups with the same email at the same moment: the unique index wins.
        if (err.code === 11000) throw new HttpError(400, "User already exists with this email");
        throw err;
    }

    await upsertStreamUser(newUser);
    signupsTotal.inc();

    startSession(res, newUser._id);
    res.status(201).json({ success: true, user: newUser });
}

export async function logout(req, res) {
    const token = req.cookies?.jwt;
    if (token) await revokeToken(token);
    // clearCookie must not carry maxAge, or Express warns / it may not clear.
    const { maxAge: _maxAge, ...clearOptions } = cookieOptions();
    res.clearCookie("jwt", clearOptions);
    res.status(200).json({ success: true, message: "Logout successfully !" });
}

export async function onBoard(req, res) {
    const { fullName, bio, nativeLanguage, learningLanguage, location, profilePic } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
            fullName,
            bio,
            nativeLanguage,
            learningLanguage,
            location,
            ...(profilePic ? { profilePic } : {}),
            isOnBoarded: true,
        },
        { new: true }
    );

    if (!updatedUser) throw new HttpError(404, "User not found");

    await cacheDel(keys.authUser(req.user.id));
    await upsertStreamUser(updatedUser);

    res.status(200).json({ success: true, user: updatedUser });
}

export function me(req, res) {
    res.status(200).json({ success: true, user: req.user });
}
