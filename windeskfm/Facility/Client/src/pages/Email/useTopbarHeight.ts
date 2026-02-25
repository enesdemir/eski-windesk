/**
 * Custom hook to get the topbar height based on viewport width.
 * 
 * This hook provides a single source of truth for topbar height calculations,
 * eliminating magic numbers and ensuring consistency across the application.
 * 
 * @returns The topbar height in pixels as a number
 */
import { useTheme, useMediaQuery } from '@mui/material';

const TOPBAR_HEIGHT_DESKTOP = 64; // 4rem
const TOPBAR_HEIGHT_MOBILE = 114; // 7.125rem
const MOBILE_BREAKPOINT = 1091; // Matches $tabletBreakpoint in SCSS

export function useTopbarHeight(): number {
  const theme = useTheme();
  const isMobile = useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT}px)`);
  
  return isMobile ? TOPBAR_HEIGHT_MOBILE : TOPBAR_HEIGHT_DESKTOP;
}

/**
 * CSS custom property values for use in styled components or inline styles.
 * These values are exported for cases where hooks cannot be used.
 */
export const TOPBAR_HEIGHT = {
  desktop: `${TOPBAR_HEIGHT_DESKTOP}px`,
  mobile: `${TOPBAR_HEIGHT_MOBILE}px`,
} as const;
