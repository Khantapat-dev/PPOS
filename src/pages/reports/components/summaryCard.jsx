const SummaryCard = ({
  title,
  value,
  icon: Icon,
  iconColor = "text-primary",
  iconBackground = "bg-primary-light",
  description,
}) => {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-3 md:p-5">
      <div className="flex items-start justify-between gap-2 md:items-center md:gap-3">
        <span className="min-w-0 text-xs leading-relaxed text-text-secondary md:text-sm">
          {title}
        </span>

        <div
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg md:size-11 md:rounded-xl ${iconBackground}`}
        >
          <Icon className={`size-4 md:size-[22px] ${iconColor}`} />
        </div>
      </div>

      <p className="mt-2 break-words text-lg font-semibold tabular-nums md:mt-3 md:text-2xl">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-[10px] leading-relaxed text-text-secondary md:text-xs">
          {description}
        </p>
      )}
    </div>
  );
};

export default SummaryCard;