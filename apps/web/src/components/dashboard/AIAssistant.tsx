"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  memo,
} from "react"; import axios from "axios";

import {
  Bot,
  Send,
  User,
  Sparkles,
  Trash2,
  Terminal,
  Rocket,
  Code,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Prism as SyntaxHighlighter,
} from "react-syntax-highlighter";

import {
  oneDark,
} from "react-syntax-highlighter/dist/esm/styles/prism";

import { Copy, Check } from "lucide-react";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ChatResponse {
  success: boolean;
  message: string;
  data: {
    reply: string;
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const suggestions = [
  {
    title: "Analyze my project",
    description: "Get an overview of your project.",
    icon: Code,
  },
  {
    title: "Deployment failure",
    description: "Help me troubleshoot deployment errors.",
    icon: Rocket,
  },
  {
    title: "Generate Dockerfile",
    description: "Create a Dockerfile for my application.",
    icon: Terminal,
  },
];


const MarkdownMessage = memo(function MarkdownMessage({
  content,
}: {
  content: string;
}) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <div className="ai-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1>{children}</h1>,
          h2: ({ children }) => <h2>{children}</h2>,
          h3: ({ children }) => <h3>{children}</h3>,

          p: ({ children }) => <p>{children}</p>,

          ul: ({ children }) => <ul>{children}</ul>,
          ol: ({ children }) => <ol>{children}</ol>,
          li: ({ children }) => <li>{children}</li>,

          strong: ({ children }) => <strong>{children}</strong>,
          em: ({ children }) => <em>{children}</em>,

          blockquote: ({ children }) => (
            <blockquote>{children}</blockquote>
          ),

          hr: () => <hr />,

          table: ({ children }) => (
            <div className="ai-table-wrapper">
              <table>{children}</table>
            </div>
          ),

          thead: ({ children }) => <thead>{children}</thead>,
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => <th>{children}</th>,
          td: ({ children }) => <td>{children}</td>,

          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),

          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const code = String(children).replace(/\n$/, "");

            if (match) {
              return (
                <div className="ai-code-block">
                  <div className="ai-code-header">
                    <span>{match[1].toUpperCase()}</span>

                    <button
                      type="button"
                      onClick={() => copyCode(code)}
                    >
                      {copiedCode === code ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}

                      {copiedCode === code ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <SyntaxHighlighter
                    language={match[1]}
                    style={oneDark}
                    PreTag="div"
                  >
                    {code}
                  </SyntaxHighlighter>
                </div>
              );
            }

            return (
              <code className="ai-inline-code" {...props}>
                {children}
              </code>
            );
          },

          pre: ({ children }) => <>{children}</>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

const ChatInput = memo(function ChatInput({
  loading,
  onSend,
}: {
  loading: boolean;
  onSend: (text: string) => void;
}) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || loading) return;

    onSend(input);
    setInput("");
  };

  return (
    <form
      className="ai-input-container"
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        placeholder="Ask NexOps AI anything about DevOps..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={loading}
      />

      <button
        type="submit"
        disabled={!input.trim() || loading}
        aria-label="Send message"
      >
        <Send size={18} />
      </button>
    </form>
  );
});

const ChatMessage = memo(function ChatMessage({
  message,
}: {
  message: Message;
}) {
  return (
    <div
      className={`ai-message ${message.role === "user"
        ? "user-message"
        : "assistant-message"
        }`}
    >
      <div className="ai-message-avatar">
        {message.role === "assistant" ? (
          <Bot size={17} />
        ) : (
          <User size={17} />
        )}
      </div>

      <div className="ai-message-content">
        <span>
          {message.role === "assistant" ? "NexOps AI" : "You"}
        </span>

        {message.role === "assistant" ? (
          <MarkdownMessage content={message.content} />
        ) : (
          <p>{message.content}</p>
        )}
      </div>
    </div>
  );
});

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I'm NexOps AI, your DevOps assistant. How can I help you today?",
    },
  ]);
  const [conversationSummary, setConversationSummary] = useState("");
  const [contextMessages, setContextMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);

  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);


  const sendMessage = useCallback(async (text: string) => {
    const trimmedText = text.trim();

    if (!trimmedText || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedText,
    };

    const assistantMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content: "",
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
      assistantMessage,
    ]);

    setLoading(true);

    // Add the new user message to existing AI context
    const updatedContext = [
      ...contextMessages,
      {
        role: "user" as const,
        content: trimmedText,
      },
    ];

    let assistantReply = "";
    let updatedSummary = conversationSummary;
    let streamError = "";
    let processedLength = 0;
    let buffer = "";
    let streamCompleted = false;

    const processEvent = (event: string) => {
      const dataLine = event
        .split("\n")
        .find((line) => line.startsWith("data: "));

      if (!dataLine) return;

      const data = dataLine.slice(6);

      if (data === "[DONE]") {
        streamCompleted = true;
        return;
      }

      try {
        const parsed = JSON.parse(data);

        if (parsed.error) {
          streamError = parsed.error;
          return;
        }

        // Receive updated conversation summary
        if (parsed.type === "summary") {
          updatedSummary = parsed.summary || "";
          setConversationSummary(updatedSummary);
          return;
        }

        // Receive streamed AI response
        if (parsed.type === "content" && parsed.content) {
          assistantReply += parsed.content;

          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantMessage.id
                ? {
                  ...message,
                  content: assistantReply,
                }
                : message
            )
          );
        }
      } catch (error) {
        console.error("Invalid streaming data:", error);
      }
    };

    try {
      await axios.post(
        `${API_URL}/api/dashboard/chat`,
        {
          messages: updatedContext,
          conversationSummary: updatedSummary,
        },
        {
          responseType: "text",
          adapter: "xhr",
          timeout: 180000,

          onDownloadProgress: (progressEvent) => {
            const responseText = (
              progressEvent.event?.target as XMLHttpRequest | null
            )?.responseText;

            if (typeof responseText !== "string") return;

            const newText = responseText.slice(processedLength);

            processedLength = responseText.length;
            buffer += newText;

            const events = buffer.split("\n\n");

            buffer = events.pop() || "";

            events.forEach(processEvent);
          },
        }
      );

      // Process any remaining SSE event
      if (buffer.trim()) {
        processEvent(buffer);
        buffer = "";
      }

      if (streamError) {
        throw new Error(streamError);
      }

      if (!streamCompleted) {
        throw new Error(
          "The AI response ended unexpectedly."
        );
      }

      // Save the latest six messages plus the completed AI response.
      // Older messages are now represented by the summary.
      const recentContext = [
        ...updatedContext.slice(-6),
        {
          role: "assistant" as const,
          content: assistantReply,
        },
      ];

      setContextMessages(recentContext);

      console.log("Conversation memory updated.");
      console.log("Summary length:", updatedSummary.length);
      console.log("Recent messages:", recentContext.length);

    } catch (error) {
      console.error("AI Assistant Error:", error);

      let errorMessage = "Something went wrong. Please try again.";

      if (axios.isAxiosError(error)) {
        console.log("HTTP Status:", error.response?.status);
        console.log("Backend Error:", error.response?.data);

        const responseData = error.response?.data;

        if (typeof responseData === "string") {
          try {
            errorMessage =
              JSON.parse(responseData).message || errorMessage;
          } catch {
            errorMessage = responseData || errorMessage;
          }
        } else {
          errorMessage = responseData?.message || errorMessage;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessage.id
            ? {
              ...message,
              content: `**Error:** ${errorMessage}`,
            }
            : message
        )
      );

    } finally {
      setLoading(false);
    }
  }, [contextMessages, conversationSummary, loading]);


  const clearChat = () => {
    if (loading) return;

    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content: "Hello! I'm NexOps AI. What would you like to work on?",
      },
    ]);

    setConversationSummary("");
    setContextMessages([]);
  };


  return (
    <div className="dashboard-panel ai-assistant-panel">

      {/* Header */}
      <div className="ai-header">
        <div className="ai-header-info">
          <div className="ai-avatar">
            <Bot size={22} />
          </div>

          <div>
            <h2>NexOps AI Assistant</h2>
            <p>
              <span className="ai-online-dot"></span>
              {loading ? "Thinking..." : "Ready to assist"}
            </p>
          </div>
        </div>

        <button
          className="ai-clear-button"
          onClick={clearChat}
          title="Clear conversation"
          disabled={loading}
        >
          <Trash2 size={17} />
        </button>
      </div>

      {/* Messages */}
      <div className="ai-chat-messages">

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
          />
        ))}

        {loading && messages[messages.length - 1]?.content === "" && (
          <div className="ai-message assistant-message">
            <div className="ai-message-avatar">
              <Bot size={17} />
            </div>

            <div className="ai-message-content">
              <span>NexOps AI</span>
              <p className="ai-typing">Thinking...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />

      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="ai-suggestions">
          <h3>
            <Sparkles size={15} />
            Try asking
          </h3>

          <div className="ai-suggestion-grid">
            {suggestions.map((suggestion) => {
              const Icon = suggestion.icon;

              return (
                <button
                  key={suggestion.title}
                  className="ai-suggestion-card"
                  onClick={() => sendMessage(suggestion.title)}
                  disabled={loading}
                >
                  <Icon size={19} />

                  <strong>{suggestion.title}</strong>

                  <span>{suggestion.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput
        loading={loading}
        onSend={sendMessage}
      />

      {/* Footer */}
      <div className="ai-footer">
        <span>Powered by NexOps AI</span>
        <span>Groq AI · Connected</span>
      </div>

    </div>
  );
}