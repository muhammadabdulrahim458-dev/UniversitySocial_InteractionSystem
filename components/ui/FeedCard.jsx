// components/ui/FeedCard.tsx


export function FeedCard({ name, text }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-background/50 p-4 transition-all hover:bg-accent">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
          {name.charAt(0)}
        </div>
        <div>
          <h4 className="font-medium">{name}</h4>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      </div>
    </div>
  );
}