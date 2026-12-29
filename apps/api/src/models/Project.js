import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    repositoryUrl: {
      type: String,
      default: null,
      trim: true,
      validate: {
        validator: function (value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "Invalid repository URL",
      },
    },

    provider: {
      type: String,
      enum: ["github", "gitlab", "bitbucket", "other"],
      default: "github",
    },

    repositoryOwner: {
      type: String,
      default: null,
      trim: true,
    },

    repositoryName: {
      type: String,
      default: null,
      trim: true,
    },

    defaultBranch: {
      type: String,
      default: "main",
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for retrieving a user's projects by creation date
projectSchema.index({ user: 1, createdAt: -1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;