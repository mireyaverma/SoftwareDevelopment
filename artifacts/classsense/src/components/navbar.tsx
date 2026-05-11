import { Link, useRoute } from "wouter";
import { Moon, Sun, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./theme-provider";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/hearing", label: "Hearing Support" },
  { href: "/vision", label: "Vision Support" },
  { href: "/cognitive", label: "Cognitive Support" },
  { href: "/settings", label: "Settings" },
  { href: "/about", label: "About" },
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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur" data-testid="navbar">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/">
          <div
            data-testid="navbar-logo"
            className={cn(
              "flex items-center cursor-pointer rounded-lg",
              theme === "dark" ? "px-0 py-0" : "bg-white px-3 py-1"
            )}
          >
            <img
              src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
              alt="ClassSense"
              className="h-8 w-auto"
            />
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {links.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            data-testid="button-theme-toggle"
            className="ml-2"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </nav>

        {/* Mobile Nav */}
        <div className="flex items-center gap-2 md:hidden">
          <Button
            variant="ghost"
            size="icon"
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
              <nav className="flex flex-col gap-4 mt-8">
                {links.map((link) => (
                  <NavLink key={link.href} {...link} onClick={() => setIsOpen(false)} />
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
