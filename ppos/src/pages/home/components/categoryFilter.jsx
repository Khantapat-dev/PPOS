const CategoryFilter = ({ categories = [], selectedCategory, onChange }) => {
  const items = [
    {
      id: "all",
      name: "ทั้งหมด",
    },
    ...categories,
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 md:gap-3">
      {items.map((category) => {
        const isActive = selectedCategory === category.id;

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category.id)}
            className={`h-9 shrink-0 whitespace-nowrap rounded-lg border px-3 md:h-10 md:min-w-28 md:px-4 ${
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
