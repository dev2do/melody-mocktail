import { useState, useEffect } from "react";

export function useScrollVisibility(h) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (typeof h !== "number") {
      console.warn("useScrollVisibility: 'h' should be a number");
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      setIsVisible(scrollY < h);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // initialize on mount

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [h]);

  return isVisible;
}
