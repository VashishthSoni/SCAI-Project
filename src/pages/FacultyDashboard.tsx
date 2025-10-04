import Navbar from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCheck, Users, FileText, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

const FacultyDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("facultyId");
    localStorage.removeItem("facultyEmail");
    navigate("/faculty-login");
  };

  const handleViewProfile = () => {
    navigate("/faculty-profile");
  };

  const handleViewStudents = () => {
    navigate("/view-students");
  };

  const handleRequestLeave = () => {
    navigate("/faculty-leave-request");
  };

  const handleViewNotifications = () => {
    navigate("/faculty-notifications");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Faculty Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Manage your classes and students</p>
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
              <CardDescription>View and manage your faculty details</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleViewProfile}>View Profile</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Students</CardTitle>
              <CardDescription>View and manage student information</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleViewStudents}>View Students</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <FileText className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Request Leave</CardTitle>
              <CardDescription>Submit your leave requests</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={handleRequestLeave}>Request Leave</Button>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer">
            <CardHeader>
              <Bell className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Notifications</CardTitle>
              <CardDescription>View important updates and alerts</CardDescription>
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

export default FacultyDashboard;
