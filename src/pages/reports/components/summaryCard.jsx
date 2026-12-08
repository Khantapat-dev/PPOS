const SummaryCard = ({
  title,
  value,
  icon: Icon,
  iconColor = "text-primary",
  iconBackground = "bg-primary-light",
  description,
}) => {
  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-text-secondary">
          {title}
        </span>

        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <Icon
            size={22}
            className={iconColor}
          />
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-text-secondary">
          {description}
        </p>
      )}
    </div>
  );
};

export default SummaryCard;