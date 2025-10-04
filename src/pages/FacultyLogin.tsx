import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FacultyLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = {
      email: (e.target as any).facultyEmail.value,
      password: (e.target as any).facultyPassword.value,
    };

    try {
      const response = await fetch(
        "https://ilyn8n.app.n8n.cloud/webhook/4a6ec039-0d8a-4c7a-ae08-63e44cadc44afl",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        localStorage.setItem("facultyId", result.facultyId);
        localStorage.setItem("facultyEmail", formData.email);
        toast({
          title: "Login Successful!",
          description: "Welcome back to Smart Campus AI",
        });
        setTimeout(() => {
          setLoading(false);
          navigate("/faculty-dashboard");
        }, 1000);
      } else {
        setLoading(false);
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: result.message || "Invalid credentials. Please try again.",
        });
      }
    } catch (err) {
      console.error("Login error:", err);
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Something went wrong. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-12">
        <div className="max-w-md mx-auto animate-fade-in">
          <Card className="shadow-large">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-primary/10 rounded-full">
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Faculty Login</CardTitle>
              <CardDescription>Enter your credentials to access your dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="facultyEmail">Email Address</Label>
                  <Input
                    id="facultyEmail"
                    type="email"
                    placeholder="faculty@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facultyPassword">Password</Label>
                  <Input
                    id="facultyPassword"
                    type="password"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? "Logging in..." : "Login"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <Link to="/faculty-register" className="text-primary hover:underline font-medium">
                    Register here
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FacultyLogin;
