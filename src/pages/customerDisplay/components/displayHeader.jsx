import { Monitor } from "lucide-react";

const DisplayHeader = ({ isConnected = false }) => {
  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-border bg-white px-4 md:px-8">
      {/* Logo */}
      <div className="select-none text-3xl font-bold tracking-tight md:text-4xl">
        <span className="text-primary">P</span>
        POS
      </div>

      {/* Connection Status */}
      <div className="flex items-center gap-3">
        <Monitor
          size={22}
          className="hidden text-text-secondary sm:block"
        />

        <div className="flex items-center gap-2">
          <span
            className={`size-2.5 rounded-full ${
              isConnected
                ? "bg-success"
                : "bg-disabled"
            }`}
          />

          <span className="text-sm text-text-secondary">
            {isConnected
              ? "เชื่อมต่อแล้ว"
              : "รอการเชื่อมต่อ"}
          </span>
        </div>
      </div>
    </header>
  );
};

export default DisplayHeader;