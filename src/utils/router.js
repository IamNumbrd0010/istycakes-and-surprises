import { useEffect, useState, useCallback } from "react";

// Automatically reads the base path from vite.config.js
const BASE_URL = import.meta.env.BASE_URL || "/";
const BASE_PATH = BASE_URL === "/" ? "" : BASE_URL.replace(/\/+$/, "");

// Removes the GitHub repository prefix before checking the route
function getAppPathname(pathname) {
  let path = pathname || "/";

  if (BASE_PATH && path.startsWith(BASE_PATH)) {
    path = path.slice(BASE_PATH.length) || "/";
  }

  return path.startsWith("/") ? path : `/${path}`;
}

export function getRouteFromPathname(pathname) {
  const appPath = getAppPathname(pathname);
  const clean = appPath.replace(/\/+$/, "") || "/";

  if (clean.startsWith("/admin")) {
    const parts = clean.split("/").filter(Boolean);

    return {
      area: "admin",
      section: parts[1] || "overview",
      pathname: clean,
    };
  }

  const map = {
    "/": "home",
    "/cakes": "cakes",
    "/bespoke": "bespoke",
    "/about": "about",
    "/reviews": "reviews",
    "/cart": "cart",
  };

  return {
    area: "storefront",
    tab: map[clean] || "home",
    pathname: clean,
  };
}

export function useSpaRouter() {
  const [route, setRoute] = useState(() =>
    getRouteFromPathname(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getRouteFromPathname(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((toPath) => {
    const target = toPath.startsWith("/") ? toPath : `/${toPath}`;

    // Adds the repository prefix automatically on GitHub Pages
    const fullTarget = `${BASE_PATH}${target === "/" ? "/" : target}`;

    if (window.location.pathname !== fullTarget) {
      window.history.pushState({}, "", fullTarget);
    }

    setRoute(getRouteFromPathname(fullTarget));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  return { route, navigate };
}
