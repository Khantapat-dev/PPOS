import { useSyncExternalStore } from "react";

const useMediaQuery = (query) => {
  const subscribe = (callback) => {
    const mediaQuery = window.matchMedia(query);

    mediaQuery.addEventListener("change", callback);

    return () => {
      mediaQuery.removeEventListener("change", callback);
    };
  };

  const getSnapshot = () => {
    return window.matchMedia(query).matches;
  };

  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => false,
  );
};

export default useMediaQuery;