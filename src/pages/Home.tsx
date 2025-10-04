import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, BookOpen, Users, Calendar, Bell, FileText, TrendingUp, UserCheck } from "lucide-react";
import Navbar from "@/components/Navbar";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Navbar />
      
      {/* Hero Section */}
      <section className="section-container py-20">
        <div className="text-center space-y-6 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground">
            Smart Campus AI Assistant
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Empowering students and faculty with AI-driven automation, intelligent workflows, 
            and seamless campus management
          </p>
          <div className="flex justify-center gap-4 pt-6">
            <Link to="/student-login">
              <Button size="lg" className="btn-gradient">
                <GraduationCap className="mr-2 h-5 w-5" />
                Student Portal
              </Button>
            </Link>
            <Link to="/faculty-login">
              <Button size="lg" variant="outline">
                <Users className="mr-2 h-5 w-5" />
                Faculty Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Student Corner */}
      <section className="section-container py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">Student Corner</h2>
          <p className="text-lg text-muted-foreground">Everything you need for your academic journey</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="card-hover">
            <CardHeader>
              <UserCheck className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Student Profile</CardTitle>
              <CardDescription>View and manage your personal details and enrollment information</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <BookOpen className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Learning Resources</CardTitle>
              <CardDescription>Access courses, notes, presentations, and exam papers</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <TrendingUp className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Career Guidance</CardTitle>
              <CardDescription>AI-powered career counseling and personalized recommendations</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Calendar className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Leave Management</CardTitle>
              <CardDescription>Submit and track your leave requests in real-time</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Bell className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Stay updated with circulars, deadlines, and announcements</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <FileText className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Academic Records</CardTitle>
              <CardDescription>View grades, attendance, and performance analytics</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Faculty Corner */}
      <section className="section-container py-16 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">Faculty Corner</h2>
          <p className="text-lg text-muted-foreground">Streamline teaching and administrative tasks</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="card-hover">
            <CardHeader>
              <UserCheck className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Faculty Profile</CardTitle>
              <CardDescription>Manage your profile and view teaching assignments</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <BookOpen className="h-12 w-12 text-primary mb-2" />
              <CardTitle>My Courses</CardTitle>
              <CardDescription>Access and manage all courses you're teaching</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Student Management</CardTitle>
              <CardDescription>View student lists, attendance, and performance data</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Calendar className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Leave Approvals</CardTitle>
              <CardDescription>Review and approve student leave requests efficiently</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <FileText className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Request Leave</CardTitle>
              <CardDescription>Submit your leave requests and track approval status</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Bell className="h-12 w-12 text-primary mb-2" />
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Get alerts for pending tasks and important updates</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
