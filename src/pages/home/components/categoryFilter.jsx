const CategoryFilter = ({
  categories = [],
  selectedCategory,
  onChange,
}) => {
  const items = [
    {
      id: "all",
      name: "ทั้งหมด",
    },
    ...categories,
  ];

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {items.map((category) => {
        const isActive =
          selectedCategory === category.id;

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category.id)}
            className={`h-10 min-w-28 shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors ${
              isActive
                ? "border-primary bg-primary text-white"
                : "border-gray-300 bg-white text-text-secondary hover:border-primary hover:text-primary"
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;