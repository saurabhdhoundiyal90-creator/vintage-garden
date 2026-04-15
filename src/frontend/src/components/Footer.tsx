export default function Footer() {
  const year = new Date().getFullYear();
  const utm = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;
  return (
    <footer className="border-t border-border bg-card py-4 mt-auto">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">Vintage Garden</span>
        <span>
          © {year}. Built with love using{" "}
          <a
            href={utm}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </span>
      </div>
    </footer>
  );
}
