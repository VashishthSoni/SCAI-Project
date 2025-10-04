import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const leaveSchema = z.object({
  enrollment: z.string().min(1, "Enrollment number is required"),
  studentName: z.string().min(1, "Student name is required"),
  studentEmail: z.string().email("Invalid email address"),
  fromDate: z.date({
    required_error: "From date is required",
  }),
  toDate: z.date({
    required_error: "To date is required",
  }),
  hodEmail: z.string().email("Invalid HOD email address"),
  facultyEmail: z.string().email("Invalid faculty email address"),
  facultyName: z.string().min(1, "Faculty name is required"),
  reason: z.string().min(5, "Reason must be at least 5 characters"),
  deptName: z.string().min(1, "Department name is required"),
  document: z.string().url("Please provide a valid Google Drive link").optional().or(z.literal("")),
}).refine((data) => data.toDate >= data.fromDate, {
  message: "To date must be after or equal to from date",
  path: ["toDate"],
});

type LeaveFormValues = z.infer<typeof leaveSchema>;

interface LeaveRequest {
  requestId: string;
  status: string;
  leaveStatus: string;
  studentName: string;
  fromDate: string;
  toDate: string;
  leaveDays: number;
  submittedAt: string;
  reason: string;
}

const StudentLeaveRequest = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);

  const form = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      enrollment: localStorage.getItem("studentEnrollment") || "",
      studentName: "",
      studentEmail: localStorage.getItem("studentEmail") || "",
      reason: "",
      hodEmail: "",
      facultyEmail: "",
      facultyName: "",
      deptName: "",
      document: "",
    },
  });

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      const studentEmail = localStorage.getItem("studentEmail");
      
      if (!studentEmail) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("https://ilyn8n.app.n8n.cloud/webhook/7c1b9d44-26ac-43b7-b0b5-86fa7e6b2367sfetchlr", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ Student_Email: studentEmail }),
        });

        if (response.ok) {
          const result = await response.json();
          const leavesData = result.Leaves || [];
          
          const formattedRequests = leavesData.map((leave: any) => {
            const leaveData = leave.data || leave;
            return {
              requestId: leaveData["Request Id"] || leaveData.id || `REQ-${Date.now()}`,
              status: leaveData.Status || "Submitted",
              leaveStatus: leaveData["Leave Status"] || "Pending",
              studentName: leaveData["StudentName"] || "",
              fromDate: leaveData.From || leaveData["From Date"] || "",
              toDate: leaveData.To || leaveData["To Date"] || "",
              leaveDays: leaveData.Days || 0,
              submittedAt: leaveData["Request Date"] || leaveData.createdTime || new Date().toISOString(),
              reason: leaveData.Reason || "",
            };
          });
          
          setLeaveRequests(formattedRequests);
        }
      } catch (error) {
        console.error("Failed to fetch leave requests:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaveRequests();
  }, []);

  const calculateLeaveDays = (fromDate: Date, toDate: Date): number => {
    const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const onSubmit = async (values: LeaveFormValues) => {
    setIsSubmitting(true);

    const leaveDays = calculateLeaveDays(values.fromDate, values.toDate);

    const webhookData = {
      Enrollment: values.enrollment,
      StudentName: values.studentName,
      Student_Email: values.studentEmail,
      From: format(values.fromDate, "yyyy-MM-dd"),
      To: format(values.toDate, "yyyy-MM-dd"),
      Days: leaveDays,
      HOD_Email: values.hodEmail,
      Faculty_Email: values.facultyEmail,
      Faculty_Name: values.facultyName,
      Reason: values.reason,
      Document_URL: values.document || "",
      Dept_Name: values.deptName,
    };

    try {
      const response = await fetch("https://ilyn8n.app.n8n.cloud/webhook/c88c5478-d9f5-4167-8656-92fcc1e144bastulr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(webhookData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit leave request");
      }

      const result = await response.json();

      const newRequest: LeaveRequest = {
        requestId: result["Request ID"] || `REQ-${Date.now()}`,
        status: result.Status || "Submitted",
        leaveStatus: result["Leave Status"] || "Pending",
        studentName: values.studentName,
        fromDate: format(values.fromDate, "dd MMM yyyy"),
        toDate: format(values.toDate, "dd MMM yyyy"),
        leaveDays: leaveDays,
        submittedAt: new Date().toISOString(),
        reason: values.reason,
      };

      setLeaveRequests((prev) => [newRequest, ...prev]);

      toast({
        title: "Leave Request Submitted Successfully!",
        description: `Request ID: ${newRequest.requestId}. Your request is ${newRequest.leaveStatus}.`,
      });

      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Unable to submit leave request. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Leave Request</h1>
          <p className="text-muted-foreground">Submit and manage your leave requests</p>
        </div>

        {/* Leave Requests History */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Clock className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : leaveRequests.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">My Leave Requests</h2>
            <div className="space-y-4">
              {leaveRequests.map((request) => (
                <Card key={request.requestId} className="card-hover">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <FileText className="h-8 w-8 text-primary mt-1" />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">Request #{request.requestId}</h3>
                            {getStatusIcon(request.leaveStatus)}
                            <span className={cn(
                              "text-sm font-medium",
                              request.leaveStatus.toLowerCase() === "approved" && "text-green-500",
                              request.leaveStatus.toLowerCase() === "rejected" && "text-red-500",
                              request.leaveStatus.toLowerCase() === "pending" && "text-yellow-500"
                            )}>
                              {request.leaveStatus}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {request.leaveDays} day(s)
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Duration:</span> {request.fromDate} to {request.toDate}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Reason:</span> {request.reason}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Submitted on {new Date(request.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Leave Request Form */}
        <Card>
          <CardHeader>
            <CardTitle>Submit New Leave Request</CardTitle>
            <CardDescription>Fill in all the required details for your leave request</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Student Information */}
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="enrollment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Enrollment Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter enrollment number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studentName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Email */}
                <FormField
                  control={form.control}
                  name="studentEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="student@university.edu" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Department Name */}
                <FormField
                  control={form.control}
                  name="deptName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter department name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Faculty Information */}
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="facultyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculty Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter faculty name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="facultyEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculty Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="faculty@university.edu" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* HOD Email */}
                <FormField
                  control={form.control}
                  name="hodEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HOD Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="hod@university.edu" {...field} />
                      </FormControl>
                      <FormDescription>Enter your Head of Department's email address</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date Selection */}
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fromDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>From Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="toDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>To Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Reason */}
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for Leave</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide a detailed reason for your leave request"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Document URL */}
                <FormField
                  control={form.control}
                  name="document"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supporting Document (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://drive.google.com/..."
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide a Google Drive link to any supporting documents (medical certificate, etc.)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Leave Request"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentLeaveRequest;
