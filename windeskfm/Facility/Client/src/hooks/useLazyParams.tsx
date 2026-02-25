import { useState, useEffect } from "react";
import { ILazyParams } from "../interfaces/signumTable";

interface Params {
  sortFieldParams?: string;
  sortTypeParams?: string;
}

export function useLazyParams({ sortFieldParams = "createdAt", sortTypeParams = "DESC" }: Params = {}) {
  const [lazyParams, setLazyParams] = useState<ILazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    sortField: sortFieldParams,
    sortOrder: sortTypeParams === "ASC" ? 1 : 0,
    filters: {
      searchField: "",
      searchValue: "",
      searchType: "",
      searchValueGlobal: "",
    },
  });
  return { lazyParams, setLazyParams };
}
