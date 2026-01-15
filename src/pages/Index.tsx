import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Activity, Phone, LogOut, MessageSquarePlus } from "lucide-react";
import { HealthcareChat } from "@/components/chat/HealthcareChat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { User } from "@supabase/supabase-js";

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
        if (!session?.user) {
          navigate("/auth");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (!session?.user) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-calm">
        <div className="animate-pulse-gentle">
          <Heart className="w-12 h-12 text-healthcare-500" />
        </div>
      </div>
    );
  }

  if (!user) return null;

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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/feedback")}
              className="text-muted-foreground hover:text-foreground"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">Feedback</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">Sign Out</span>
            </Button>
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
