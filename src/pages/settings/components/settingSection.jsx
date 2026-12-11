const SettingSection = ({
  title,
  description,
  icon: Icon,
  children,
}) => {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-3 md:p-5">
      {/* Section Header */}
      <div className="flex items-start gap-3 md:items-center">
        {Icon && (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary md:size-11">
            <Icon className="size-5 md:size-[22px]" />
          </div>
        )}

        <div className="min-w-0">
          <h2 className="text-sm font-semibold md:text-base">
            {title}
          </h2>

          {description && (
            <p className="mt-1 break-words text-xs text-text-secondary md:text-sm">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Section Content */}
      <div className="mt-4 min-w-0 border-t border-border pt-4 md:mt-5 md:pt-5">
        {children}
      </div>
    </section>
  );
};

export default SettingSection;