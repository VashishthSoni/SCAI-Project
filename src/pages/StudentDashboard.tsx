import Navbar from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCheck, TrendingUp, Calendar, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

const StudentDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("studentEnrollment");
    localStorage.removeItem("studentEmail");
    navigate("/student-login");
  };

  const handleViewProfile = () => {
    navigate("/student-profile");
  };

  const handleCareerGuidance = () => {
    window.open("https://ilyn8n.app.n8n.cloud/webhook/5c747b45-0912-4152-8475-063b470f7c2a/chat", "_blank");
  };

  const handleViewNotifications = () => {
    navigate("/student-notifications");
  };

  const handleLeaveRequest = () => {
    navigate("/student-leave-request");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Student Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's your overview</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <UserCheck className="h-12 w-12 text-primary mb-2" />
              <CardTitle>My Profile</CardTitle>
              <CardDescription>View and manage your personal details</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleViewProfile}>View Profile</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <TrendingUp className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Career Guidance</CardTitle>
              <CardDescription>Get AI-powered career counseling</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleCareerGuidance}>Start Chat</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <Calendar className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Leave Request</CardTitle>
              <CardDescription>Submit and track your leave requests</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleLeaveRequest}>Request Leave</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <Bell className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Notifications</CardTitle>
              <CardDescription>View circulars and announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleViewNotifications}>View All</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
