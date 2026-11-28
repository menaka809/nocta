"use client";

import { useState } from "react";
import ShopView from "./ShopView";
import { useLocationSearch } from "@/lib/useLocationSearch";
import { filtersToQuery, parseFilters, type Filters } from "@/lib/shop";

/**
 * Filters start from the URL and every change is written back with
 * replaceState, so the address bar is always a shareable link to this view.
 * The server renders the whole collection; a shared link's filters apply in
 * place once the page hydrates.
 */
export default function ShopFromUrl() {
  const search = useLocationSearch();
  const [picked, setPicked] = useState<Filters | null>(null);
  const filters = picked ?? parseFilters(new URLSearchParams(search));

  const update = (next: Filters) => {
    setPicked(next);
    const qs = filtersToQuery(next);
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  };

  return <ShopView filters={filters} onChange={update} />;
}
