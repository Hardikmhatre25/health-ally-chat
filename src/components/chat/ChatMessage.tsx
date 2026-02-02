import { cn } from "@/lib/utils";
import { Heart, User, Info } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export const ChatMessage = ({ role, content, isStreaming }: ChatMessageProps) => {
  const isUser = role === "user";
  
  // Check for emergency keywords - only for truly urgent situations
  const isEmergency = !isUser && (
    content.toLowerCase().includes("call 911") ||
    content.toLowerCase().includes("emergency room") ||
    content.toLowerCase().includes("seek immediate medical")
  );

  // Check for important health notes (non-emergency)
  const hasHealthNote = !isUser && !isEmergency && (
    content.toLowerCase().includes("consult") ||
    content.toLowerCase().includes("doctor") ||
    content.toLowerCase().includes("professional")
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
            : isEmergency
            ? "bg-amber-500 text-white"
            : "gradient-health text-white"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : isEmergency ? (
          <Info className="w-4 h-4" />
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
            : isEmergency
            ? "bg-amber-50 text-amber-900 border border-amber-200 rounded-tl-md"
            : "bg-chat-ai text-chat-ai-foreground rounded-tl-md"
        )}
      >
        <div className={cn(
          "text-sm leading-relaxed prose prose-sm max-w-none",
          isUser ? "prose-invert" : "prose-slate",
          "[&>ul]:my-2 [&>ul]:pl-4 [&>ol]:my-2 [&>ol]:pl-4",
          "[&>p]:my-1.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0",
          "[&_strong]:font-semibold [&_strong]:text-primary",
          isEmergency && "[&_strong]:text-amber-700"
        )}>
          <ReactMarkdown>{content}</ReactMarkdown>
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse-soft rounded-sm" />
          )}
        </div>
      </div>
    </div>
  );
};