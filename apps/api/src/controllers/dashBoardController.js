import Groq from 'groq-sdk';
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from apps/api/
dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})


const getDashboardStats = async (req, res) => {
    try {
        // Temporary data until PostgreSQL integration
        const stats = {
            totalProjects: 12,
            activeDeployments: 8,
            successfulDeployments: 248,
            failedDeployments: 5
        };

        res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            data: stats
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
            error: error.message
        });
    }
};

const getDeploymentAnalytics = async (req, res) => {
    try {
        const { period = "weekly" } = req.query;

        let analyticsData;

        if (period === "monthly") {
            analyticsData = [
                { name: "Week 1", successful: 85, failed: 12 },
                { name: "Week 2", successful: 110, failed: 9 },
                { name: "Week 3", successful: 95, failed: 15 },
                { name: "Week 4", successful: 140, failed: 8 }
            ];
        } else {
            analyticsData = [
                { name: "Mon", successful: 18, failed: 3 },
                { name: "Tue", successful: 25, failed: 2 },
                { name: "Wed", successful: 21, failed: 4 },
                { name: "Thu", successful: 32, failed: 2 },
                { name: "Fri", successful: 28, failed: 3 },
                { name: "Sat", successful: 38, failed: 1 },
                { name: "Sun", successful: 34, failed: 2 }
            ];
        }

        res.status(200).json({
            success: true,
            message: "Deployment analytics fetched successfully",
            data: analyticsData
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch deployment analytics",
            error: error.message
        });
    }
};

const getRecentDeployments = async (req, res) => {
    try {
        // Temporary data until PostgreSQL integration
        const deployments = [
            {
                id: "DEP-1001",
                projectName: "E-commerce Platform",
                environment: "Production",
                status: "Success",
                deployedAt: "2026-12-23T10:30:00Z",
            },
            {
                id: "DEP-1002",
                projectName: "Portfolio Website",
                environment: "Staging",
                status: "In Progress",
                deployedAt: "2026-12-23T09:45:00Z",
            },
            {
                id: "DEP-1003",
                projectName: "AI Chat Application",
                environment: "Production",
                status: "Failed",
                deployedAt: "2026-12-23T08:20:00Z",
            },
            {
                id: "DEP-1004",
                projectName: "Task Management App",
                environment: "Development",
                status: "Success",
                deployedAt: "2026-12-22T16:15:00Z",
            },
            {
                id: "DEP-1005",
                projectName: "NexOps Dashboard",
                environment: "Production",
                status: "Success",
                deployedAt: "2026-12-22T14:00:00Z",
            },
        ];

        res.status(200).json({
            success: true,
            message: "Recent deployments fetched successfully",
            data: deployments,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch recent deployments",
            error: error.message,
        });
    }
};

const getSystemHealth = async (req, res) => {
    try {
        // Temporary monitoring data
        const systemHealth = {
            status: "Operational",
            cpuUsage: 42,
            memoryUsage: 68,
            diskUsage: 54,
            uptime: "14 days, 6 hours",
            services: [
                {
                    name: "API Server",
                    status: "Operational"
                },
                {
                    name: "Database",
                    status: "Operational"
                },
                {
                    name: "Deployment Engine",
                    status: "Operational"
                },
                {
                    name: "AI Engine",
                    status: "Operational"
                }
            ]
        };

        res.status(200).json({
            success: true,
            message: "System health fetched successfully",
            data: systemHealth
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch system health",
            error: error.message
        });
    }
};


const chatWithAI = async (req, res) => {
    try {
        const { messages, conversationSummary = "" } = req.body;

        // Validate request
        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Messages are required",
            });
        }

        if (
            typeof conversationSummary !== "string" ||
            conversationSummary.length > 10000
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation summary",
            });
        }

        const validMessages = messages.every(
            (message) =>
                message &&
                ["user", "assistant"].includes(message.role) &&
                typeof message.content === "string" &&
                message.content.trim().length > 0 &&
                message.content.length <= 8000
        );

        if (!validMessages) {
            return res.status(400).json({
                success: false,
                message: "Invalid message format",
            });
        }

        let summary = conversationSummary;

        const MAX_RECENT_MESSAGES = 6;
        const SUMMARY_TRIGGER = 10;
        const MAX_SUMMARY_INPUT = 4000;

        let recentMessages = messages;

        // Summarize only when enough messages accumulate
        if (messages.length > SUMMARY_TRIGGER) {
            const olderMessages = messages.slice(
                0,
                -MAX_RECENT_MESSAGES
            );

            recentMessages = messages.slice(
                -MAX_RECENT_MESSAGES
            );

            // Limit summary input size
            let selectedMessages = [];
            let totalCharacters = 0;

            for (
                let i = olderMessages.length - 1;
                i >= 0;
                i--
            ) {
                const message = olderMessages[i];

                if (
                    totalCharacters + message.content.length >
                    MAX_SUMMARY_INPUT
                ) {
                    break;
                }

                selectedMessages.unshift(message);
                totalCharacters += message.content.length;
            }

            if (selectedMessages.length > 0) {
                console.log("Updating conversation summary...");

                const summaryResponse = await groq.chat.completions.create({
                    model:
                        process.env.GROQ_MODEL ||
                        "openai/gpt-oss-20b",

                    messages: [
                        {
                            role: "system",
                            content: `
                                    You are NexOps AI's conversation memory manager.

                                    Create an updated, concise conversation summary.

                                    Preserve:
                                    - User's project details
                                    - Technologies and frameworks
                                    - User requirements and preferences
                                    - Important decisions
                                    - Errors and solutions
                                    - Completed tasks
                                    - Current progress
                                    - Unresolved issues

                                    Combine the existing summary with the new messages.
                                    Keep important technical details.
                                    Do not invent information.
                                    Keep the summary under 350 words.
                                    `,
                        },
                        {
                            role: "user",
                            content: `
                                    EXISTING SUMMARY: ${summary || "No previous summary."} NEW CONVERSATION MESSAGES:
                                    ${selectedMessages
                                    .map(
                                        (message) =>
                                            `${message.role.toUpperCase()}: ${message.content}`
                                    )
                                    .join("\n\n")}

                                    Generate the updated summary.
                                    `,
                        },
                    ],

                    max_completion_tokens: 400,
                });

                summary =
                    summaryResponse.choices[0]?.message?.content ||
                    summary;

                console.log("Conversation summary updated.");
            }
        }

        // Configure SSE
        res.setHeader(
            "Content-Type",
            "text/event-stream"
        );

        res.setHeader(
            "Cache-Control",
            "no-cache, no-transform"
        );

        res.setHeader(
            "Connection",
            "keep-alive"
        );

        res.setHeader(
            "X-Accel-Buffering",
            "no"
        );

        res.flushHeaders?.();

        // Send summary to frontend
        res.write(
            `data: ${JSON.stringify({
                type: "summary",
                summary,
            })}\n\n`
        );

        // Generate AI response
        const systemPrompt = `
You are NexOps AI, an expert DevOps assistant.

Provide detailed, accurate and practical explanations.

Use Markdown formatting:
- Clear headings
- Bullet points
- Numbered steps
- Code blocks with language identifiers
- Tables when useful

Explain technical concepts with examples.

You operate in advisory mode.
Never claim to execute operations you haven't performed.

PREVIOUS CONVERSATION MEMORY:
${summary || "No previous conversation summary."}

Use this memory to maintain context.
`;

        const stream = await groq.chat.completions.create({
            model:
                process.env.GROQ_MODEL ||
                "openai/gpt-oss-20b",

            messages: [
                {
                    role: "system",
                    content: systemPrompt,
                },
                ...recentMessages,
            ],

            stream: true,
            max_completion_tokens: 2048,
        });

        // Stream response
        for await (const chunk of stream) {
            if (res.destroyed || res.writableEnded) {
                break;
            }

            const content =
                chunk.choices[0]?.delta?.content;

            if (content) {
                res.write(
                    `data: ${JSON.stringify({
                        type: "content",
                        content,
                    })}\n\n`
                );
            }
        }

        if (!res.destroyed && !res.writableEnded) {
            res.write("data: [DONE]\n\n");
            res.end();
        }

    } catch (error) {
        console.error("Groq Streaming Error:", {
            message: error.message,
            status: error.status,
            details: error.error,
        });

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Failed to generate AI response",
            });
        }

        if (!res.destroyed && !res.writableEnded) {
            res.write(
                `data: ${JSON.stringify({
                    error: "AI generation failed. Please try again.",
                })}\n\n`
            );

            res.end();
        }
    }
};



export { getDashboardStats, getDeploymentAnalytics, getRecentDeployments, getSystemHealth, chatWithAI };