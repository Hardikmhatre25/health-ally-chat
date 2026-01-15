import { useState, useEffect } from "react";
import { MessageSquare, Clock, CheckCircle, Eye, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Feedback {
  id: string;
  title: string;
  content: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
  user_id: string;
  profiles?: {
    email: string | null;
    full_name: string | null;
  };
}

interface FeedbackListProps {
  isAdmin: boolean;
  refreshTrigger?: number;
}

const statusConfig: Record<string, { label: string; icon: React.ReactNode; variant: "default" | "secondary" | "outline" }> = {
  new: { label: "New", icon: <Clock className="w-3 h-3" />, variant: "default" },
  reviewed: { label: "Reviewed", icon: <Eye className="w-3 h-3" />, variant: "secondary" },
  resolved: { label: "Resolved", icon: <CheckCircle className="w-3 h-3" />, variant: "outline" },
};

export function FeedbackList({ isAdmin, refreshTrigger }: FeedbackListProps) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const fetchFeedback = async () => {
    try {
      const query = supabase
        .from("feedback")
        .select(`
          *,
          profiles (
            email,
            full_name
          )
        `)
        .order("created_at", { ascending: false });

      const { data, error } = await query;

      if (error) throw error;
      setFeedback(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading feedback",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [refreshTrigger]);

  const handleUpdate = async () => {
    if (!selectedFeedback) return;
    setUpdating(true);

    try {
      const updates: { status?: string; admin_notes?: string } = {};
      if (newStatus && newStatus !== selectedFeedback.status) {
        updates.status = newStatus;
      }
      if (adminNotes !== (selectedFeedback.admin_notes || "")) {
        updates.admin_notes = adminNotes;
      }

      if (Object.keys(updates).length === 0) {
        setSelectedFeedback(null);
        return;
      }

      const { error } = await supabase
        .from("feedback")
        .update(updates)
        .eq("id", selectedFeedback.id);

      if (error) throw error;

      toast({
        title: "Feedback updated",
        description: "The feedback has been updated successfully.",
      });

      setSelectedFeedback(null);
      fetchFeedback();
    } catch (error: any) {
      toast({
        title: "Error updating feedback",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("feedback").delete().eq("id", id);
      if (error) throw error;

      toast({
        title: "Feedback deleted",
        description: "The feedback has been removed.",
      });
      fetchFeedback();
    } catch (error: any) {
      toast({
        title: "Error deleting feedback",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-1/3"></div>
              <div className="h-4 bg-muted rounded w-1/4 mt-2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-16 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (feedback.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <MessageSquare className="w-12 h-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">
            {isAdmin ? "No feedback submissions yet." : "You haven't submitted any feedback yet."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {feedback.map((item) => {
        const status = statusConfig[item.status] || statusConfig.new;
        
        return (
          <Card key={item.id} className="border-healthcare-200 hover:shadow-soft transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 flex-wrap">
                    <span>{format(new Date(item.created_at), "MMM d, yyyy 'at' h:mm a")}</span>
                    {isAdmin && item.profiles && (
                      <>
                        <span>•</span>
                        <span>{item.profiles.full_name || item.profiles.email}</span>
                      </>
                    )}
                  </CardDescription>
                </div>
                <Badge variant={status.variant} className="flex items-center gap-1">
                  {status.icon}
                  {status.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-foreground whitespace-pre-wrap">{item.content}</p>
              
              {item.admin_notes && (
                <div className="bg-muted/50 rounded-lg p-3 border">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Admin Response</p>
                  <p className="text-sm">{item.admin_notes}</p>
                </div>
              )}

              {isAdmin && (
                <div className="flex gap-2 pt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedFeedback(item);
                          setAdminNotes(item.admin_notes || "");
                          setNewStatus(item.status);
                        }}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Manage
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Manage Feedback</DialogTitle>
                        <DialogDescription>
                          Update the status and add notes for this feedback.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Status</label>
                          <Select value={newStatus} onValueChange={setNewStatus}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="reviewed">Reviewed</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Admin Notes</label>
                          <Textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="Add notes or response..."
                            className="min-h-[100px]"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setSelectedFeedback(null)}>
                          Cancel
                        </Button>
                        <Button onClick={handleUpdate} disabled={updating}>
                          {updating ? "Saving..." : "Save Changes"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
