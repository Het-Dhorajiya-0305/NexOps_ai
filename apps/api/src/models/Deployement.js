import mongoose from "mongoose";

const deploymentSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      default: "development",
    },

    status: {
      type: String,
      enum: ["pending", "running", "success", "failed", "cancelled"],
      default: "pending",
    },

    branch: {
      type: String,
      default: "main",
    },

    commitHash: {
      type: String,
      default: null,
    },

    commitMessage: {
      type: String,
      default: "",
    },

    deploymentUrl: {
      type: String,
      default: null,
    },

    logs: {
      type: String,
      default: "",
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Deployment = mongoose.model("Deployment", deploymentSchema);

export default Deployment;