import { Feather } from 'lucide-react';

export function Header() {
  return (
    <header className="py-6 px-4 md:px-6">
      <div className="container mx-auto flex items-center gap-3">
        <Feather className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          Day Weaver
        </h1>
      </div>
    </header>
  );
}
