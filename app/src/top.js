// a new card / question must start at the top: otherwise the old scroll position leaves the new (shorter) card above the screen
import { useLayoutEffect } from "react";
export const useTop = (dep) => useLayoutEffect(() => { window.scrollTo(0, 0); }, [dep]);
