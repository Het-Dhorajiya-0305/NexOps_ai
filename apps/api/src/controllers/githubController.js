import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import fs from "fs";
import path from "path";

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

// Decrypt GitHub access token
const decryptToken = (encryptedToken) => {
    const key = Buffer.from(
        process.env.GITHUB_TOKEN_ENCRYPTION_KEY,
        "hex"
    );

    if (key.length !== 32) {
        throw new Error("Invalid GitHub encryption key");
    }

    const [ivHex, authTagHex, encryptedHex] =
        encryptedToken.split(":");

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(encryptedHex, "hex")),
        decipher.final(),
    ]);

    return decrypted.toString("utf8");
};

// Generate GitHub App JWT
const generateGitHubAppJWT = () => {
    const privateKeyPath = path.resolve(
        process.cwd(),
        process.env.GITHUB_PRIVATE_KEY_PATH
    );

    const privateKey = fs.readFileSync(
        privateKeyPath,
        "utf8"
    );

    const now = Math.floor(Date.now() / 1000);

    return jwt.sign(
        {
            iat: now - 60,
            exp: now + 9 * 60,
            iss: process.env.GITHUB_APP_ID,
        },
        privateKey,
        {
            algorithm: "RS256",
        }
    );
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

// Get GitHub App installations accessible to the user
export const getGitHubInstallations = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("+github.accessToken");

        if (!user || !user.github?.accessToken) {
            return res.status(400).json({
                success: false,
                message: "Please connect your GitHub account first.",
            });
        }

        const accessToken = decryptToken(
            user.github.accessToken
        );

        const response = await fetch(
            "https://api.github.com/user/installations?per_page=100",
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to fetch installations"
            );
        }

        const installations = (data.installations || []).map(
            (installation) => ({
                id: installation.id,
                account: installation.account.login,
                avatar: installation.account.avatar_url,
                type: installation.target_type,
                repositorySelection: installation.repository_selection,
            })
        );

        return res.status(200).json({
            success: true,
            data: installations,
        });

    } catch (error) {
        console.error("GitHub Installations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch GitHub installations",
        });
    }
};


// Get repositories from a GitHub App installation
export const getGitHubRepositories = async (req, res) => {
    try {
        const { installationId } = req.query;

        if (!installationId || !/^\d+$/.test(installationId)) {
            return res.status(400).json({
                success: false,
                message: "Valid installation ID is required.",
            });
        }

        const user = await User.findById(req.userId)
            .select("+github.accessToken");

        if (!user || !user.github?.accessToken) {
            return res.status(400).json({
                success: false,
                message: "Please connect your GitHub account first.",
            });
        }

        const userAccessToken = decryptToken(
            user.github.accessToken
        );

        // Verify that this installation is accessible to this user
        const installationsResponse = await fetch(
            "https://api.github.com/user/installations?per_page=100",
            {
                headers: {
                    Authorization: `Bearer ${userAccessToken}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            }
        );

        const installationsData = await installationsResponse.json();

        if (!installationsResponse.ok) {
            throw new Error(
                installationsData.message || "Unable to verify installation"
            );
        }

        const installation = (
            installationsData.installations || []
        ).find(
            (item) => String(item.id) === installationId
        );

        if (!installation) {
            return res.status(403).json({
                success: false,
                message: "This installation is not accessible to your GitHub account.",
            });
        }

        // Generate GitHub App JWT
        const appJWT = generateGitHubAppJWT();

        // Generate installation access token
        const tokenResponse = await fetch(
            `https://api.github.com/app/installations/${installationId}/access_tokens`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${appJWT}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            }
        );

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok) {
            throw new Error(
                tokenData.message || "Failed to generate installation token"
            );
        }

        // Fetch repositories
        const repositoriesResponse = await fetch(
            "https://api.github.com/installation/repositories?per_page=100",
            {
                headers: {
                    Authorization: `Bearer ${tokenData.token}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            }
        );

        const repositoriesData = await repositoriesResponse.json();

        if (!repositoriesResponse.ok) {
            throw new Error(
                repositoriesData.message || "Failed to fetch repositories"
            );
        }

        const repositories = (
            repositoriesData.repositories || []
        ).map((repo) => ({
            id: repo.id,
            name: repo.name,
            fullName: repo.full_name,
            description: repo.description,
            url: repo.html_url,
            cloneUrl: repo.clone_url,
            private: repo.private,
            defaultBranch: repo.default_branch,
            language: repo.language,
            owner: repo.owner.login,
            ownerAvatar: repo.owner.avatar_url,
            updatedAt: repo.updated_at,
        }));

        return res.status(200).json({
            success: true,
            total: repositoriesData.total_count,
            data: repositories,
        });

    } catch (error) {
        console.error("GitHub Repositories Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch GitHub repositories",
        });
    }
};