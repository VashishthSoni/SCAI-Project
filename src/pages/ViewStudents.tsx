import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ViewStudents = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState("");
  const [studentsData, setStudentsData] = useState<any[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const facultyId = localStorage.getItem("facultyId");
    if (!facultyId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please login again",
      });
      navigate("/faculty-login");
      return;
    }

    try {
      const response = await fetch(
        "https://ilyn8n.app.n8n.cloud/webhook/8c68efa3-8db0-4e64-9900-173e50455959fstu",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ facultyid: facultyId, department }),
        }
      );

      const result = await response.json();
      console.log("API Response:", result);
      
      // Handle the response format: [{ students: [...] }]
      let students = [];
      if (Array.isArray(result) && result.length > 0 && result[0].students) {
        students = result[0].students;
      } else if (result.students) {
        // Fallback for direct { students: [...] } format
        students = result.students;
      }
      
      setStudentsData(students);
      setLoading(false);
      
      if (students.length === 0) {
        toast({
          title: "No Students Found",
          description: "No students found in this department",
        });
      }
    } catch (err) {
      console.error("Fetch students error:", err);
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch students data",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <Button variant="outline" onClick={() => navigate("/faculty-dashboard")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card className="shadow-large mb-6">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Search className="h-6 w-6" />
              View Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select value={department} onValueChange={setDepartment} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Departments</SelectItem>
                    <SelectItem value="CSE">Computer Science Engineering</SelectItem>
                    <SelectItem value="CoE">Computer Engineering</SelectItem>
                    <SelectItem value="ECE">Electronics & Communication Engineering</SelectItem>
                    <SelectItem value="EE">Electrical Engineering</SelectItem>
                    <SelectItem value="ME">Mechanical Engineering</SelectItem>
                    <SelectItem value="CE">Civil Engineering</SelectItem>
                    <SelectItem value="IT">Information Technology</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? "Fetching..." : "Fetch Students"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {studentsData.length > 0 && (
          <Card className="shadow-large">
            <CardHeader>
              <CardTitle className="text-xl">Students List ({studentsData.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Enrollment</TableHead>
                      <TableHead>First Name</TableHead>
                      <TableHead>Last Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>CPI</TableHead>
                      <TableHead>SPI</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>DOB</TableHead>
                      <TableHead>Fee Status</TableHead>
                      <TableHead>Mentor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentsData.map((student, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{student["Enrollment"]}</TableCell>
                        <TableCell>{student["First Name"]}</TableCell>
                        <TableCell>{student["Last Name"]}</TableCell>
                        <TableCell>{student["Student Email"]}</TableCell>
                        <TableCell>{student["Phone"]}</TableCell>
                        <TableCell>{student["Dept_name (from Department)"]?.[0] || "N/A"}</TableCell>
                        <TableCell>{student["Current Semester"]}</TableCell>
                        <TableCell>{student["CPI"]}</TableCell>
                        <TableCell>{student["SPI"]}</TableCell>
                        <TableCell>{student["Gender"]}</TableCell>
                        <TableCell>{student["DOB"]}</TableCell>
                        <TableCell>
                          <span className={student["Fee Status"] === "Paid" ? "text-green-600" : "text-red-600"}>
                            {student["Fee Status"]}
                          </span>
                        </TableCell>
                        <TableCell>
                          {student["first_name (from Mentor ID)"]?.[0]} {student["last_name (from Mentor ID)"]?.[0]}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ViewStudents;
