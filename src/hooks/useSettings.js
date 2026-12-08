import { useQuery } from "@tanstack/react-query";

import {
  getSettings,
} from "../controllers/configController";

const useSettings = () => {
  return useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });
};

export { useSettings };