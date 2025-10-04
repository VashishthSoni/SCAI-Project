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
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const leaveSchema = z.object({
  facultyId: z.string().min(1, "Faculty ID is required"),
  facultyName: z.string().min(1, "Faculty Name is required"),
  leaveCategory: z.enum(["Paid", "Unpaid", "Emergency", "Sick", "Maternity"], {
    required_error: "Please select a leave category",
  }),
  fromDate: z.date({
    required_error: "From date is required",
  }),
  toDate: z.date({
    required_error: "To date is required",
  }),
  reason: z.string().min(5, "Reason must be at least 5 characters"),
  description: z.string().optional(),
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
  facultyName: string;
  leaveCategory: string;
  fromDate: string;
  toDate: string;
  leaveDays: number;
  submittedAt: string;
}

const FacultyLeaveRequest = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);

  const form = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      facultyId: localStorage.getItem("facultyId") || "",
      facultyName: "",
      leaveCategory: "Paid",
      reason: "",
      description: "",
      document: "",
    },
  });

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      const facultyEmail = localStorage.getItem("facultyEmail");
      
      if (!facultyEmail) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("https://ilyn8n.app.n8n.cloud/webhook/7c1b9d44-26ac-43b7-b0b5-86fa7e6b2367fetchlr", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ faculty_email: facultyEmail }),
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
              facultyName: leaveData["Faculty Name"] || "",
              leaveCategory: leaveData.Category || leaveData["Leave Category"] || "",
              fromDate: leaveData.From || leaveData["From Date"] || "",
              toDate: leaveData.To || leaveData["To Date"] || "",
              leaveDays: leaveData["Leave Days"] || 0,
              submittedAt: leaveData["Request Date"] || leaveData.createdTime || new Date().toISOString(),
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

  // Calculate leave days
  const calculateLeaveDays = (fromDate: Date, toDate: Date): number => {
    const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const onSubmit = async (values: LeaveFormValues) => {
    setIsSubmitting(true);

    const leaveDays = calculateLeaveDays(values.fromDate, values.toDate);

    const webhookData = {
      facultyId: values.facultyId,
      facultyName: values.facultyName,
      leaveCategory: values.leaveCategory,
      fromDate: format(values.fromDate, "yyyy-MM-dd"),
      toDate: format(values.toDate, "yyyy-MM-dd"),
      reason: values.reason,
      description: values.description || "",
      "Leave Days": leaveDays,
      document: values.document || "",
    };

    try {
      const response = await fetch("https://ilyn8n.app.n8n.cloud/webhook/fb9aba93-1d28-4e8e-b92f-0cc618ba74f8", {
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

      // Add the new request to the list
      const newRequest: LeaveRequest = {
        requestId: result["Request ID"] || `REQ-${Date.now()}`,
        status: result.Status || "Submitted",
        leaveStatus: result["Leave Status"] || "Pending",
        facultyName: values.facultyName,
        leaveCategory: values.leaveCategory,
        fromDate: format(values.fromDate, "dd MMM yyyy"),
        toDate: format(values.toDate, "dd MMM yyyy"),
        leaveDays: leaveDays,
        submittedAt: new Date().toISOString(),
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
                            {request.leaveCategory} Leave • {request.leaveDays} day(s)
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Duration:</span> {request.fromDate} to {request.toDate}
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
                {/* Faculty Information */}
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="facultyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculty ID</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter faculty ID" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="facultyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculty Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>


                {/* Leave Category */}
                <FormField
                  control={form.control}
                  name="leaveCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Leave Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select leave category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Paid">Paid Leave</SelectItem>
                          <SelectItem value="Unpaid">Unpaid Leave</SelectItem>
                          <SelectItem value="Emergency">Emergency Leave</SelectItem>
                          <SelectItem value="Sick">Sick Leave</SelectItem>
                          <SelectItem value="Maternity">Maternity Leave</SelectItem>
                        </SelectContent>
                      </Select>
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
                        <Input placeholder="Brief reason for your leave" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Details (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide any additional information about your leave request..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Document Link */}
                <FormField
                  control={form.control}
                  name="document"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supporting Document (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Google Drive link only" {...field} />
                      </FormControl>
                      <FormDescription>
                        Please provide a Google Drive link to any supporting documents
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

export default FacultyLeaveRequest;
