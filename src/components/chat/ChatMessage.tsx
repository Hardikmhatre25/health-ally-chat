import { cn } from "@/lib/utils";
import { Heart, User, AlertTriangle } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export const ChatMessage = ({ role, content, isStreaming }: ChatMessageProps) => {
  const isUser = role === "user";
  
  // Check for emergency keywords to highlight urgent messages
  const isUrgent = !isUser && (
    content.toLowerCase().includes("emergency") ||
    content.toLowerCase().includes("call 911") ||
    content.toLowerCase().includes("seek immediate")
  );

  return (
    <div
      className={cn(
        "flex gap-3 animate-fade-in",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center",
          isUser
            ? "bg-chat-user text-chat-user-foreground"
            : isUrgent
            ? "bg-health-urgent text-white"
            : "gradient-health text-white"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : isUrgent ? (
          <AlertTriangle className="w-4 h-4" />
        ) : (
          <Heart className="w-4 h-4" />
        )}
      </div>

      {/* Message bubble */}
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 shadow-card",
          isUser
            ? "bg-chat-user text-chat-user-foreground rounded-tr-md"
            : isUrgent
            ? "bg-red-50 text-red-900 border border-red-200 rounded-tl-md"
            : "bg-chat-ai text-chat-ai-foreground rounded-tl-md"
        )}
      >
        <div className="text-sm leading-relaxed whitespace-pre-wrap">
          {content}
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse-soft rounded-sm" />
          )}
        </div>
      </div>
    </div>
  );
};
