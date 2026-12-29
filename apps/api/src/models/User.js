import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: function () {
                return this.authProvider === "local";
            },
            select: false,
        },

        avatar: {
            type: String,
            default: null,
        },

        authProvider: {
            type: String,
            enum: ["local", "google", "github"],
            default: "local",
        },
        github: {
            id: {
                type: String,
                default: null,
            },

            username: {
                type: String,
                default: null,
            },

            avatar: {
                type: String,
                default: null,
            },

            accessToken: {
                type: String,
                default: null,
                select: false,
            },

            connectedAt: {
                type: Date,
                default: null,
            },
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", userSchema);

export default User;