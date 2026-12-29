import Project from "../models/Project.js";

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      repositoryUrl,
      provider,
      repositoryOwner,
      repositoryName,
      defaultBranch,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    let extractedOwner = repositoryOwner || null;
    let extractedName = repositoryName || null;

    // Extract repository owner and name from URL
    if (repositoryUrl) {
      try {
        const parsedUrl = new URL(repositoryUrl);
        
        const pathParts = parsedUrl.pathname
          .split("/")
          .filter(Boolean);

        // Remove .git extension
        const lastPart = pathParts[pathParts.length - 1];

        if (lastPart) {
          pathParts[pathParts.length - 1] = lastPart.replace(/\.git$/i, "");
        }

        if (pathParts.length >= 2) {
          extractedName =
            extractedName || pathParts[pathParts.length - 1];

          extractedOwner =
            extractedOwner ||
            pathParts.slice(0, -1).join("/");
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid repository URL",
        });
      }
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      repositoryUrl: repositoryUrl || null,
      provider,
      repositoryOwner: extractedOwner,
      repositoryName: extractedName,
      defaultBranch: defaultBranch || "main",
      user: req.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });

  } catch (error) {
    console.error("Create Project Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create project",
    });
  }
};

// GET ALL PROJECTS
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// GET SINGLE PROJECT
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOne({
      _id: id,
      user: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Get Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "repositoryUrl",
      "provider",
      "repositoryOwner",
      "repositoryName",
      "defaultBranch",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined && !updates.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name cannot be empty",
      });
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: id,
        user: req.userId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    console.error("Update Project Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update project",
    });
  }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};