import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const StudentLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = {
      enrollment: (e.target as any).studentNo.value,
      email: (e.target as any).studentEmail.value,
      password: (e.target as any).studentPassword.value,
    };

    try {
      const response = await fetch(
        "https://ilyn8n.app.n8n.cloud/webhook/4a6ec039-0d8a-4c7a-ae08-63e44cadc44asl",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        localStorage.setItem("studentEnrollment", formData.enrollment);
        localStorage.setItem("studentEmail", formData.email);
        toast({
          title: "Login Successful!",
          description: "Welcome back to Smart Campus AI",
        });
        setTimeout(() => {
          setLoading(false);
          navigate("/student-dashboard");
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
                  <GraduationCap className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Student Login</CardTitle>
              <CardDescription>Enter your credentials to access your dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="studentNo">Enrollment Number</Label>
                  <Input
                    id="studentNo"
                    placeholder="E.g. 223SBECE54043"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentEmail">Email Address</Label>
                  <Input
                    id="studentEmail"
                    type="email"
                    placeholder="student@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentPassword">Password</Label>
                  <Input
                    id="studentPassword"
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
                  <Link to="/student-register" className="text-primary hover:underline font-medium">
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

export default StudentLogin;
