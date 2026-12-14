import { useEffect, useState } from 'react';

/**
 * `false` in the first render and `true` after the component has mounted. For content that must
 * arrive after its container, such as a live region's text (WCAG 4.1.3).
 */
function useHasMounted(): boolean {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return hasMounted;
}

export { useHasMounted };
