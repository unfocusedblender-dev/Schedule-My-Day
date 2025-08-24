import { Feather } from 'lucide-react';

export function Header() {
  return (
      <div className="flex items-center gap-3 p-2">
        <Feather className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold text-foreground tracking-tight group-data-[collapsible=icon]:hidden">
          Day Weaver
        </h1>
      </div>
  );
}
