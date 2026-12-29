import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";

const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";

const GITHUB_API_URL = "https://api.github.com";

// Encrypt GitHub access token
const encryptToken = (token) => {
    const key = Buffer.from(
        process.env.GITHUB_TOKEN_ENCRYPTION_KEY,
        "hex"
    );

    if (key.length !== 32) {
        throw new Error("Invalid GitHub encryption key");
    }

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        "aes-256-gcm",
        key,
        iv
    );

    const encrypted = Buffer.concat([
        cipher.update(token, "utf8"),
        cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return [
        iv.toString("hex"),
        authTag.toString("hex"),
        encrypted.toString("hex"),
    ].join(":");
};

// Start GitHub connection
export const connectGitHub = (req, res) => {
    try {
        const state = jwt.sign(
            {
                userId: req.userId,
                purpose: "github-connect",
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "10m",
            }
        );

        const params = new URLSearchParams({
            client_id: process.env.GITHUB_CLIENT_ID,
            redirect_uri: process.env.GITHUB_CALLBACK_URL,
            state,
        });

        res.redirect(
            `${GITHUB_AUTHORIZE_URL}?${params.toString()}`
        );

    } catch (error) {
        console.error("GitHub connection error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to start GitHub connection",
        });
    }
};

// GitHub OAuth callback
export const githubCallback = async (req, res) => {
    try {
        const { code, state, error } = req.query;

        if (error) {
            return res.redirect(
                "http://localhost:3000/projects?github=cancelled"
            );
        }

        if (!code || !state) {
            return res.status(400).send(
                "Missing GitHub authorization details"
            );
        }

        // Verify state
        const decoded = jwt.verify(
            state,
            process.env.JWT_SECRET
        );

        if (decoded.purpose !== "github-connect") {
            return res.status(400).send("Invalid authorization state");
        }

        // Exchange authorization code for access token
        const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: process.env.GITHUB_CALLBACK_URL,
            }),
        });

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
            throw new Error(
                tokenData.error_description || "GitHub token exchange failed"
            );
        }

        // Get GitHub user information
        const githubResponse = await fetch(
            `${GITHUB_API_URL}/user`,
            {
                headers: {
                    Authorization: `Bearer ${tokenData.access_token}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            }
        );

        if (!githubResponse.ok) {
            throw new Error("Unable to fetch GitHub account");
        }

        const githubUser = await githubResponse.json();

        // Encrypt token before storing
        const encryptedToken = encryptToken(
            tokenData.access_token
        );

        // Update NexOps user
        await User.findByIdAndUpdate(decoded.userId, {
            $set: {
                "github.id": String(githubUser.id),
                "github.username": githubUser.login,
                "github.avatar": githubUser.avatar_url,
                "github.accessToken": encryptedToken,
                "github.connectedAt": new Date(),
            },
        });

        res.redirect(
            "http://localhost:3000/projects?github=connected"
        );

    } catch (error) {
        console.error("GitHub callback error:", error.message);

        res.redirect(
            "http://localhost:3000/projects?github=error"
        );
    }
};
