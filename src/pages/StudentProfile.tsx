import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const StudentProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const enrollment = localStorage.getItem("studentEnrollment");
      const email = localStorage.getItem("studentEmail");

      if (!enrollment || !email) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please login again to view your profile",
        });
        navigate("/student-login");
        return;
      }

      try {
        const response = await fetch(
          "https://ilyn8n.app.n8n.cloud/webhook/6370d8b5-134c-4f40-bfb8-79f7a3c23120stdp",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ enrollment, email }),
          }
        );

        const result = await response.json();
        
        // The response has a key with field names, get its value which is an array
        const firstKey = Object.keys(result)[0];
        const dataArray = result[firstKey];
        
        // Extract the first item from the array
        const data = Array.isArray(dataArray) && dataArray.length > 0 
          ? dataArray[0] 
          : result;
        
        setProfileData(data);
        setLoading(false);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setLoading(false);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load profile data",
        });
      }
    };

    fetchProfile();
  }, [navigate, toast]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <Button variant="outline" onClick={() => navigate("/student-dashboard")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Card className="shadow-large">
            <CardHeader>
              <CardTitle className="text-2xl">My Profile</CardTitle>
            </CardHeader>
            <CardContent>
              {profileData && typeof profileData === 'object' && (
                <div className="space-y-3">
                  {Object.entries(profileData)
                    .filter(([key]) => 
                      key !== 'id' && 
                      key !== 'createdTime' && 
                      key.toLowerCase() !== 'password'
                    )
                    .map(([key, value]) => {
                      // Format the display value
                      let displayValue: string;
                      if (Array.isArray(value)) {
                        displayValue = value.join(", ");
                      } else if (typeof value === 'object' && value !== null) {
                        displayValue = JSON.stringify(value);
                      } else {
                        displayValue = String(value);
                      }
                      
                      return (
                        <div key={key} className="grid grid-cols-3 gap-4 border-b pb-3 last:border-b-0">
                          <div className="font-semibold">
                            {key.replace(/_/g, " ").replace(/\(from.*?\)/g, "").trim()}:
                          </div>
                          <div className="col-span-2 text-muted-foreground break-words">
                            {displayValue}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentProfile;
