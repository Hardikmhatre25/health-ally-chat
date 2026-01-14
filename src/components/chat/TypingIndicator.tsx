import { Heart } from "lucide-react";

export const TypingIndicator = () => {
  return (
    <div className="flex gap-3 animate-fade-in">
      {/* Avatar */}
      <div className="flex-shrink-0 w-9 h-9 rounded-full gradient-health text-white flex items-center justify-center">
        <Heart className="w-4 h-4" />
      </div>

      {/* Typing bubble */}
      <div className="bg-chat-ai rounded-2xl rounded-tl-md px-4 py-3 shadow-card">
        <div className="typing-indicator flex gap-1">
          <span className="w-2 h-2 bg-primary/60 rounded-full" />
          <span className="w-2 h-2 bg-primary/60 rounded-full" />
          <span className="w-2 h-2 bg-primary/60 rounded-full" />
        </div>
      </div>
    </div>
  );
};
