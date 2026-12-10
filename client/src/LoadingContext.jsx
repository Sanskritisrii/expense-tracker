import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const LoadingContext = createContext(null);

// Shows one loading indicator while any service call is running.
//
//   start()               show the indicator (call before a service)
//   stop()                hide it (call when the service has failed, or the page has its data)
//   stopAfterNavigation() call right after navigate(): the indicator stays until the
//                         next page is on the screen, and is hidden only then
export function LoadingProvider({ children }) {
  const [count, setCount] = useState(0);
  const waitingForPage = useRef(0);
  const location = useLocation();

  const start = useCallback(() => setCount((c) => c + 1), []);
  const stop = useCallback(() => setCount((c) => Math.max(0, c - 1)), []);
  const stopAfterNavigation = useCallback(() => { waitingForPage.current += 1; }, []);

  // Runs after the new page has been drawn
  useEffect(() => {
    if (waitingForPage.current > 0) {
      waitingForPage.current -= 1;
      stop();
    }
  }, [location.key, stop]);

  return (
    <LoadingContext.Provider value={{ start, stop, stopAfterNavigation }}>
      {children}
      {count > 0 && (
        <div className="loader-overlay" role="status" aria-live="polite">
          <div className="spinner" />
          <span>Loading...</span>
        </div>
      )}
    </LoadingContext.Provider>
  );
}

export const useLoading = () => useContext(LoadingContext);
