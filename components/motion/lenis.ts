"use client";

import type Lenis from "lenis";

/**
 * The Navbar needs to pause smooth scrolling while the mobile sheet is open.
 * A module-level instance keeps that handshake out of React context.
 */
let current: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  current = instance;
}

export function getLenis() {
  return current;
}
