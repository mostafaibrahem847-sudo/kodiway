import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware navigation helpers. The site currently uses hash links for
 * in-page movement, but the switcher and any future routes go through these.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
