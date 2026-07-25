export default function Footer() {
  return (
    <footer className="border-t border-white/60 bg-white/30 py-6 text-center text-sm text-gray-500 backdrop-blur-sm">
      <p>&copy; {new Date().getFullYear()} LeadDesk Mini</p>
      <p className="mt-1">
        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 transition-colors hover:text-indigo-600"
        >
          Built for Digital Heroes Training Task
        </a>
      </p>
    </footer>
  );
}
