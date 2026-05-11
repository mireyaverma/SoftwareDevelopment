import { Navbar } from "./navbar";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col w-full bg-background selection:bg-accent selection:text-accent-foreground">
      <Navbar />
      <main id="main-content" className="flex-1 w-full relative">{children}</main>
    </div>
  );
}
