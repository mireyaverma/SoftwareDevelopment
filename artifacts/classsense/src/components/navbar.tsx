import { Link, useRoute, useLocation } from "wouter";
import { Moon, Sun, Menu, LogOut, User, Sparkles, BookOpen, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "./theme-provider";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

const STUDENT_LINKS = [
  { href: "/",        label: "Home" },
  { href: "/hearing", label: "Hearing Support" },
  { href: "/vision",  label: "Vision Support" },
  { href: "/cognitive", label: "Cognitive Support" },
  { href: "/settings", label: "Settings" },
  { href: "/about",   label: "About" },
];

const TEACHER_LINKS = [
  { href: "/",        label: "Home" },
  { href: "/teacher", label: "Teacher Dashboard" },
  { href: "/hearing", label: "Student View" },
  { href: "/settings", label: "Settings" },
  { href: "/about",   label: "About" },
];

const ALL_LINKS = [
  { href: "/",        label: "Home" },
  { href: "/hearing", label: "Hearing Support" },
  { href: "/vision",  label: "Vision Support" },
  { href: "/cognitive", label: "Cognitive Support" },
  { href: "/teacher", label: "Teacher View" },
  { href: "/settings", label: "Settings" },
  { href: "/about",   label: "About" },
];

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const [isActive] = useRoute(href);
  return (
    <Link href={href} onClick={onClick}>
      <span
        data-testid={`nav-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
        className={cn(
          "px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
          isActive
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        {label}
      </span>
    </Link>
  );
}

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { user, preview, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [, navigate] = useLocation();

  const links = user?.role === "teacher" ? TEACHER_LINKS : user ? STUDENT_LINKS : ALL_LINKS;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Preview mode banner */}
      {preview && !user && (
        <div className="w-full bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            Preview Mode — exploring ClassSense without an account
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/login">
              <Button size="sm" variant="ghost" className="h-7 text-xs text-amber-400 hover:text-amber-300 px-2">
                Log In
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="h-7 text-xs gap-1 bg-amber-500 hover:bg-amber-600 text-black">
                Sign Up Free
              </Button>
            </Link>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur" data-testid="navbar">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/">
            <div data-testid="navbar-logo" className="flex items-center cursor-pointer">
              <img
                src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
                alt="ClassSense"
                className="h-11 w-auto"
              />
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map(link => <NavLink key={link.href} {...link} />)}

            <Button
              variant="ghost" size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-theme-toggle"
              className="ml-1"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {/* Auth state */}
            {user ? (
              <div className="flex items-center gap-2 ml-1 pl-3 border-l border-border">
                <div className="flex items-center gap-1.5">
                  <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center">
                    {user.role === "teacher"
                      ? <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                      : <BookOpen className="h-3.5 w-3.5 text-primary" />}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-xs font-semibold leading-none">{user.name}</p>
                    <Badge variant="outline" className={cn("text-[10px] px-1 py-0 mt-0.5 border-0 font-medium", user.role === "teacher" ? "text-indigo-400 bg-indigo-500/10" : "text-primary bg-primary/10")}>
                      {user.role}
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : !preview ? (
              <div className="flex items-center gap-1.5 ml-1 pl-3 border-l border-border">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-xs h-8">Log In</Button>
                </Link>
                <Link href="/login">
                  <Button size="sm" className="text-xs h-8">Sign Up</Button>
                </Link>
              </div>
            ) : null}
          </nav>

          {/* Mobile Nav */}
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-theme-toggle-mobile"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetTitle className="text-left sr-only">Navigation Menu</SheetTitle>
                <nav className="flex flex-col gap-2 mt-8">
                  {links.map(link => (
                    <NavLink key={link.href} {...link} onClick={() => setIsOpen(false)} />
                  ))}
                  {user ? (
                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-semibold">{user.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => { handleLogout(); setIsOpen(false); }} className="gap-1.5 text-muted-foreground hover:text-destructive">
                        <LogOut className="h-4 w-4" />Sign Out
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button variant="outline" className="w-full">Log In</Button>
                      </Link>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button className="w-full">Sign Up Free</Button>
                      </Link>
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
