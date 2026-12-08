const SettingSection = ({
  title,
  description,
  icon: Icon,
  children,
}) => {
  return (
    <section className="rounded-xl border border-border bg-white p-5">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Icon size={22} />
          </div>
        )}

        <div>
          <h2 className="font-semibold">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-text-secondary">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-5">
        {children}
      </div>
    </section>
  );
};

export default SettingSection;