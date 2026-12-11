import { UserRound } from "lucide-react";
import { useSettings } from "../hooks/useSettings";
import { mockSettings } from "../mocks/settings";

const Header = () => {
  const { data: settings } = useSettings();

  const cashier = settings?.cashier ?? mockSettings.cashier;
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-4 md:h-20 md:px-6">
      {/* Logo */}
      <div className="shrink-0 select-none text-3xl font-bold tracking-tight md:text-4xl">
        <span className="text-primary">P</span>
        POS
      </div>

      {/* User Profile */}
      <div className="flex min-w-0 items-center gap-2 md:gap-4">
        <div className="min-w-0 text-right">
          <p className="truncate text-sm font-medium md:text-base">
            <span className="hidden sm:inline">สวัสดี </span>
            {cashier.name}
          </p>

          <p className="truncate text-xs text-text-secondary md:text-sm">
            {cashier.role}
          </p>
        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary md:size-12">
          <UserRound className="size-5 md:size-6" />
        </div>
      </div>
    </header>
  );
};

export default Header;
