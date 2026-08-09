import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

const MIN_VISIBLE_MS = 520;

/**
 * Shows a brief branded loader when the dashboard pathname changes
 * (section switches) or when the router is pending data.
 */
export function useDashboardRouteLoading() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isRouterPending = useRouterState({
    select: (s) => s.status === "pending",
  });

  const [visible, setVisible] = useState(false);
  const prevPath = useRef(pathname);
  const mounted = useRef(false);
  const hideAt = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      prevPath.current = pathname;
      return;
    }

    const pathChanged = pathname !== prevPath.current;
    if (pathChanged) {
      prevPath.current = pathname;
    }

    if (!pathChanged && !isRouterPending) return;

    setVisible(true);
    hideAt.current = Date.now() + MIN_VISIBLE_MS;

    if (hideTimer.current) clearTimeout(hideTimer.current);

    if (!isRouterPending) {
      hideTimer.current = setTimeout(() => {
        setVisible(false);
      }, MIN_VISIBLE_MS);
    }

    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [pathname, isRouterPending]);

  useEffect(() => {
    if (isRouterPending) {
      setVisible(true);
      return;
    }

    if (!visible) return;

    const remaining = Math.max(0, hideAt.current - Date.now());
    hideTimer.current = setTimeout(() => {
      setVisible(false);
    }, remaining);

    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [isRouterPending, visible]);

  return visible || isRouterPending;
}
