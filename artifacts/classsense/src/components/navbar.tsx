import { Link, useRoute, useLocation } from "wouter";
import { Moon, Sun, Menu, LogOut, BookOpen, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "./theme-provider";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

const BASE_NAV = [
  { href: "/",        label: "Home" },
  { href: "/student", label: "Student View" },
  { href: "/teacher", label: "Teacher View" },
  { href: "/settings", label: "Settings" },
  { href: "/about",   label: "About" },
];

function useNavLinks(role?: "student" | "teacher") {
  if (role === "student") return BASE_NAV.filter(l => l.href !== "/teacher");
  if (role === "teacher") return BASE_NAV.filter(l => l.href !== "/student");
  return BASE_NAV;
}

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const [isActive] = useRoute(href);
  return (
    <Link href={href} onClick={onClick}>
      <span
        data-testid={`nav-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
        className={cn(
          "px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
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
  const NAV_LINKS = useNavLinks(user?.role);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <>
      {/* Preview banner */}
      {preview && !user && (
        <div className="w-full bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 flex items-center justify-between gap-3 shrink-0">
          <span className="text-amber-400 text-xs font-medium flex items-center gap-1.5">
            ✨ Preview Mode — exploring without an account
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link href="/login">
              <Button size="sm" variant="ghost" className="h-6 text-xs px-2 text-amber-400 hover:text-amber-300">Log In</Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="h-6 text-xs px-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold">Sign Up Free</Button>
            </Link>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur" data-testid="navbar">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">

          {/* Logo */}
          <Link href="/">
            <div data-testid="navbar-logo" className="flex items-center cursor-pointer shrink-0">
              <img
                src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
                alt="ClassSense"
                className="h-9 w-auto"
              />
            </div>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-0.5 flex-1">
            {NAV_LINKS.map(link => <NavLink key={link.href} {...link} />)}
          </nav>

          {/* Desktop right side */}
          <div className="hidden lg:flex items-center gap-2 ml-auto">
            {/* Dark mode */}
            <Button variant="ghost" size="icon" className="h-8 w-8"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-theme-toggle">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* Auth state */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-border">
                <div className="flex items-center gap-1.5">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    {user.role === "teacher"
                      ? <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                      : <BookOpen className="h-3.5 w-3.5 text-primary" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-none">{user.name}</p>
                    <Badge variant="outline" className={cn(
                      "text-[10px] px-1.5 py-0 mt-0.5 border-0 font-medium h-4",
                      user.role === "teacher" ? "text-indigo-400 bg-indigo-500/10" : "text-primary bg-primary/10"
                    )}>
                      {user.role}
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive">
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pl-2 border-l border-border">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="h-8 text-xs">Log In</Button>
                </Link>
                <Link href="/login">
                  <Button size="sm" className="h-8 text-xs">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile right side */}
          <div className="flex items-center gap-1.5 ml-auto lg:hidden">
            <Button variant="ghost" size="icon" className="h-8 w-8"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-theme-toggle-mobile">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-mobile-menu">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px]">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <nav className="flex flex-col gap-1 mt-8">
                  {NAV_LINKS.map(link => (
                    <NavLink key={link.href} {...link} onClick={() => setIsOpen(false)} />
                  ))}
                </nav>
                <div className="mt-6 pt-6 border-t border-border space-y-3">
                  {user ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {user.role === "teacher"
                            ? <GraduationCap className="h-4 w-4 text-indigo-400" />
                            : <BookOpen className="h-4 w-4 text-primary" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{user.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => { handleLogout(); setIsOpen(false); }}
                        className="gap-1.5 text-muted-foreground hover:text-destructive text-xs">
                        <LogOut className="h-3.5 w-3.5" />Sign Out
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button variant="outline" className="w-full">Log In</Button>
                      </Link>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button className="w-full">Sign Up Free</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
