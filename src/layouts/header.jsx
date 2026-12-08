import { UserRound } from "lucide-react";
import { useSettings } from "../hooks/useSettings";
import { mockSettings } from "../mocks/settings";

const Header = () => {
  const { data: settings } = useSettings();

  const cashier = settings?.cashier ?? mockSettings.cashier;
  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-border bg-white px-6">
      {/* Logo */}
      <div className="select-none text-4xl font-bold tracking-tight">
        <span className="text-primary">P</span>
        POS
      </div>

      {/* User Profile */}
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="font-medium">สวัสดี {cashier.name}</p>

          <p className="text-sm text-text-secondary">{cashier.role}</p>
        </div>

        <div className="flex size-12 items-center justify-center rounded-full bg-primary-light text-primary">
          <UserRound size={24} />
        </div>
      </div>
    </header>
  );
};

export default Header;
