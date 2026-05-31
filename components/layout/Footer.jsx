// components/layout/Footer.tsx
export function Footer() {
  return (
    <footer className="border-t border-border/50 py-8 text-center text-sm text-muted-foreground">
      © {new Date().getFullYear()} UniConnect — University Social Platform
    </footer>
  );
}
