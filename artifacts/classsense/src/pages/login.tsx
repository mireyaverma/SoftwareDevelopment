import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, GraduationCap, BookOpen, Sparkles, ArrowRight, Phone, School, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

type Tab = "signin" | "signup";
type Role = "student" | "teacher";

export default function LoginPage() {
  const { login, signup, enterPreview } = useAuth();
  const [, navigate] = useLocation();
  const { theme } = useTheme();

  const [tab, setTab]         = useState<Tab>("signin");
  const [role, setRole]       = useState<Role>("student");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]     = useState("");
  const [phone, setPhone]     = useState("");
  const [school, setSchool]   = useState("");
  const [password, setPassword]   = useState("");
  const [showPw, setShowPw]   = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const resetSignup = () => {
    setFirstName(""); setLastName(""); setPhone(""); setSchool(""); setPassword(""); setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    let result: { success: boolean; error?: string };

    if (tab === "signin") {
      result = login(email, password);
    } else {
      if (!firstName.trim()) { setError("Please enter your first name."); setLoading(false); return; }
      if (!lastName.trim())  { setError("Please enter your last name.");  setLoading(false); return; }
      if (!school.trim())    { setError("Please enter your school name."); setLoading(false); return; }
      result = signup({ firstName, lastName, email, password, phone, school, role });
    }

    setLoading(false);
    if (result.success) {
      navigate(role === "teacher" ? "/teacher" : "/hearing");
    } else {
      setError(result.error ?? "Something went wrong. Please try again.");
    }
  };

  const handlePreview = () => {
    enterPreview();
    navigate("/preview");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg space-y-8">

        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <img
            src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
            alt="ClassSense"
            className="h-14 w-auto"
          />
          <p className="text-muted-foreground text-center text-sm max-w-xs">
            Accessibility tools for hearing, vision, and cognitive support in the classroom
          </p>
        </div>

        {/* Card */}
        <div className="border border-border rounded-2xl bg-card shadow-xl overflow-hidden">

          {/* Tabs */}
          <div className="flex border-b border-border">
            {(["signin", "signup"] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); }}
                className={cn(
                  "flex-1 py-3.5 text-sm font-semibold transition-colors",
                  tab === t
                    ? "bg-background text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t === "signin" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-5">

            {/* Role selector */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">I am a…</Label>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: "student", icon: <BookOpen className="h-4 w-4" />,      label: "Student" },
                  { value: "teacher", icon: <GraduationCap className="h-4 w-4" />, label: "Teacher" },
                ] as { value: Role; icon: React.ReactNode; label: string }[]).map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={cn(
                      "flex items-center gap-2.5 justify-center py-3 rounded-xl border-2 font-semibold text-sm transition-all",
                      role === r.value
                        ? r.value === "teacher"
                          ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                          : "border-primary bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:border-border"
                    )}
                  >
                    {r.icon}{r.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* ── Sign-up only fields ── */}
              {tab === "signup" && (
                <>
                  {/* First + Last name */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input
                          id="firstName"
                          placeholder="Jane"
                          value={firstName}
                          onChange={e => setFirstName(e.target.value)}
                          required
                          autoComplete="given-name"
                          className="pl-9"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        placeholder="Smith"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        required
                        autoComplete="family-name"
                      />
                    </div>
                  </div>

                  {/* School */}
                  <div className="space-y-1.5">
                    <Label htmlFor="school">School Name</Label>
                    <div className="relative">
                      <School className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="school"
                        placeholder="Lincoln High School"
                        value={school}
                        onChange={e => setSchool(e.target.value)}
                        required
                        autoComplete="organization"
                        className="pl-9"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">
                      Phone Number <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="(555) 000-0000"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        autoComplete="tel"
                        className="pl-9"
                      />
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border/60 pt-1" />
                </>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@school.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    placeholder={tab === "signup" ? "Create a password" : "Your password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={4}
                    className="pr-10"
                    autoComplete={tab === "signup" ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full gap-2 mt-1" disabled={loading}>
                {loading ? "Loading…" : tab === "signin" ? "Sign In" : "Create Account"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            {/* Switch tab hint */}
            <p className="text-center text-xs text-muted-foreground">
              {tab === "signin"
                ? <>No account? <button onClick={() => { setTab("signup"); resetSignup(); }} className="text-primary hover:underline font-medium">Create one free</button></>
                : <>Already have an account? <button onClick={() => { setTab("signin"); setError(""); }} className="text-primary hover:underline font-medium">Sign in</button></>
              }
            </p>
          </div>
        </div>

        {/* Preview Mode */}
        <div className="border border-border/60 rounded-2xl bg-card/50 p-5 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span className="font-semibold text-sm">Try without an account</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Explore the full app — see both the student experience and teacher dashboard side by side.
          </p>
          <Button variant="outline" className="w-full gap-2 border-amber-500/40 hover:bg-amber-500/10 text-amber-400" onClick={handlePreview}>
            <Sparkles className="h-4 w-4" />
            Preview Mode — No Login Required
          </Button>
        </div>
      </div>
    </div>
  );
}
