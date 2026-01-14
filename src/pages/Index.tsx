import { Heart, Activity, Phone } from "lucide-react";
import { HealthcareChat } from "@/components/chat/HealthcareChat";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col gradient-calm">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-health flex items-center justify-center shadow-soft">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-lg">MediCare AI</h1>
              <p className="text-xs text-muted-foreground">Your Health Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
              <Activity className="w-3 h-3 text-health-success" />
              <span>Online</span>
            </div>
            <a
              href="tel:911"
              className="flex items-center gap-1 text-xs bg-health-urgent/10 text-health-urgent px-3 py-1.5 rounded-full hover:bg-health-urgent/20 transition-colors"
            >
              <Phone className="w-3 h-3" />
              <span className="hidden sm:inline">Emergency: 911</span>
              <span className="sm:hidden">911</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-h-0">
        <HealthcareChat />
      </main>
    </div>
  );
};

export default Index;
