import { useQuery } from "@tanstack/react-query";
import { getCategory } from "../controllers/categoryController";

const useCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategory,
  });
};

export { useCategories };