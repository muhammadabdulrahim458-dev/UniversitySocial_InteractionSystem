"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Mail,
  Lock,
  User,
  Building,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { NetworkBackground } from "@/components/network-background";

const registerSchema = z.object({
  email: z
    .string()
    .email("Invalid email")
    .endsWith("@university.edu", "Must be a university email"),
  fullName: z.string().min(2, "Full name is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "faculty", "staff", "alumni","teacher"]),
});

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // Added for UX Step handling without losing state
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "student" },
  });

  // Watch fields to validate step 1 manually before moving forward
  const formValues = watch();

  useEffect(() => {
    fetch("/api/departments")
      .then((res) => res.json())
      .then(setDepartments)
      .catch(console.error);
  }, []);

  const handleNextStep = async () => {
    // Validate fields on the first screen before letting the user proceed
    const isStepValid = await trigger(["fullName", "email", "password"]);
    if (isStepValid) {
      setStep(2);
    }
  };

  const onSubmit = async (data) => {
    if (!selectedDept) {
      setError("Please select a department");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const semesterValue =
        selectedSemester === "none" ? null : selectedSemester;
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          deptId: parseInt(selectedDept),
          role: data.role,
          semester: semesterValue,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      toast.success("Registration successful! Please verify your email.");
      router.push("/login?registered=true");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <NetworkBackground />
      <div className="relative z-10 flex min-h-screen items-center justify-center p-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <Card className="border-border/20 bg-background/80 backdrop-blur-xl shadow-2xl">
            <CardContent className="p-6">
              {/* Header block with step indicator dots */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-sm">
                      U
                    </span>
                  </div>
                  <div>
                    <h1 className="text-lg font-semibold tracking-tight">
                      Create account
                    </h1>
                    <p className="text-xs text-muted-foreground">
                      Step {step} of 2
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <div
                    className={`h-1.5 w-6 rounded-full transition-colors ${step === 1 ? "bg-primary" : "bg-muted"}`}
                  />
                  <div
                    className={`h-1.5 w-6 rounded-full transition-colors ${step === 2 ? "bg-primary" : "bg-muted"}`}
                  />
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <AnimatePresence mode="wait">
                  {step === 1 ? (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <Label htmlFor="fullName">Full name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="fullName"
                            placeholder="John Doe"
                            className="pl-9"
                            {...register("fullName")}
                          />
                        </div>
                        {errors.fullName && (
                          <p className="text-xs text-destructive">
                            {errors.fullName.message}
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div className="space-y-1.5">
                        <Label htmlFor="email">University email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@university.edu"
                            className="pl-9"
                            {...register("email")}
                          />
                        </div>
                        {errors.email && (
                          <p className="text-xs text-destructive">
                            {errors.email.message}
                          </p>
                        )}
                      </div>

                      {/* Password */}
                      <div className="space-y-1.5">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            className="pl-9"
                            {...register("password")}
                          />
                        </div>
                        {errors.password && (
                          <p className="text-xs text-destructive">
                            {errors.password.message}
                          </p>
                        )}
                      </div>

                      <Button
                        type="button"
                        className="w-full mt-2"
                        onClick={handleNextStep}
                      >
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      {/* Role Selection */}
                      <div className="space-y-1.5">
                        <Label>I am a</Label>
                        <Select
                          onValueChange={(val) => setValue("role", val)}
                          defaultValue={formValues.role || "student"}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="teacher">Teacher</SelectItem>
                            <SelectItem value="faculty">Faculty</SelectItem>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="alumni">Alumni</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.role && (
                          <p className="text-xs text-destructive">
                            {errors.role.message}
                          </p>
                        )}
                      </div>

                      {/* Department */}
                      <div className="space-y-1.5">
                        <Label>Department</Label>
                        <Select
                          onValueChange={setSelectedDept}
                          value={selectedDept}
                        >
                          <SelectTrigger>
                            <div className="flex items-center">
                              <Building className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                              <SelectValue placeholder="Select department" />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem
                                key={dept.DEPT_ID}
                                value={dept.DEPT_ID.toString()}
                              >
                                {dept.DEPT_NAME}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Conditional Semester Rendering — Hidden if user isn't a student/alumni for cleaner UX */}
                      <div className="space-y-1.5">
                        <Label>Current Semester</Label>
                        <Select
                          onValueChange={setSelectedSemester}
                          value={selectedSemester}
                        >
                          <SelectTrigger>
                            <div className="flex items-center">
                              <GraduationCap className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                              <SelectValue placeholder="Select semester" />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Not applicable</SelectItem>
                            <SelectItem value="1st">1st Semester</SelectItem>
                            <SelectItem value="2nd">2nd Semester</SelectItem>
                            <SelectItem value="3rd">3rd Semester</SelectItem>
                            <SelectItem value="4th">4th Semester</SelectItem>
                            <SelectItem value="5th">5th Semester</SelectItem>
                            <SelectItem value="6th">6th Semester</SelectItem>
                            <SelectItem value="7th">7th Semester</SelectItem>
                            <SelectItem value="8th">8th Semester</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {error && (
                        <div className="p-2 text-xs bg-destructive/10 text-destructive rounded-md">
                          {error}
                        </div>
                      )}

                      <div className="flex space-x-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setStep(1)}
                          disabled={isLoading}
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1"
                          disabled={isLoading}
                        >
                          {isLoading
                            ? "Creating account..."
                            : "Submit Registration"}
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="text-center text-xs text-muted-foreground pt-2">
                  Already have an account?{" "}
                  <a
                    href="/login"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    Sign in
                  </a>
                </p>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
