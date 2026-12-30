import { useEffect, useState } from 'react';

// true once the element with this id has scrolled out above the screen
export default function useIsPassed(id: string) {
  const [isPassed, setPassed] = useState<boolean>(false);

  useEffect(() => {
    const element = document.getElementById(id);
    if (!element) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);

  return isPassed;
}
