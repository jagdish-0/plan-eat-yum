import { useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export const usePageLoading = () => {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleStart = () => {
      setIsLoading(true);
    };

    const handleComplete = () => {
      setIsLoading(false);
    };

    // Simulate loading state for smoother transitions
    handleStart();
    const timer = setTimeout(handleComplete, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [pathname, searchParams]);

  return isLoading;
};
