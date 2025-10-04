import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bell, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
}

const FacultyNotifications = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const email = localStorage.getItem("facultyEmail");
      const facultyId = localStorage.getItem("facultyId");

      if (!email || !facultyId) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please login again to view notifications",
        });
        navigate("/faculty-login");
        return;
      }

      try {
        const response = await fetch(
          "https://ilyn8n.app.n8n.cloud/webhook/7c1b9d44-26ac-43b7-b0b5-86fa7e6b2367fetchnoti",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, faculty_id: facultyId }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          
          // Transform response into notification format
          if (Array.isArray(data)) {
            const formattedNotifications = data.map((item: any, index: number) => ({
              id: item.id || item.ID || `notif-${index}`,
              type: item.Type || item.type || "Notification",
              title: item.Title || item.title || "Notification",
              message: item.Message || item.message || "",
              timestamp: item.createdTime || item.timestamp || new Date().toISOString(),
            }));
            setNotifications(formattedNotifications);
          } else if (data) {
            // Single notification object
            setNotifications([{
              id: data.id || data.ID || "notif-1",
              type: data.Type || data.type || "Notification",
              title: data.Title || data.title || "Notification",
              message: data.Message || data.message || "",
              timestamp: data.createdTime || data.timestamp || new Date().toISOString(),
            }]);
          }
        }
        setLoading(false);
      } catch (err) {
        console.error("Notifications fetch error:", err);
        setLoading(false);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load notifications",
        });
      }
    };

    fetchNotifications();
  }, [navigate, toast]);


  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <Button variant="outline" onClick={() => navigate("/faculty-dashboard")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bell className="h-8 w-8 text-primary" />
            Notifications
          </h1>
          <p className="text-muted-foreground">View all your notifications and updates</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <Card key={notification.id} className="card-hover">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Bell className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div className="flex-1 space-y-3">
                      <h3 className="text-xl font-semibold">{notification.title}</h3>
                      <p className="text-foreground whitespace-pre-line leading-relaxed">{notification.message}</p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                        <span className="font-medium">Type: {notification.type}</span>
                        <span>{new Date(notification.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-center text-muted-foreground">
                No notifications at this time
              </CardTitle>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FacultyNotifications;
