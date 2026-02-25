import { Dropdown } from "primereact/dropdown";
import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSitesLazyQuery } from "@/graphql/queries/site/sites.queries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { InputText } from "primereact/inputtext";

interface SiteDropdownProps {
  onChange: (value: any) => void;
}

export const SiteDropdown = ({ onChange }: SiteDropdownProps) => {
  const { t } = useTranslation(["common"]);
  const [sitesData, setSitesData] = useState<any[]>([]);
  const [selectedSite, setSelectedSite] = useState<any>(null);
  const [searchText, setSearchText] = useState<string>("");
  const [filterValue, setFilterValue] = useState<string>("");
  const [hasMore, setHasMore] = useState<boolean>(true);
  const dropdownRef = useRef<any>(null);
  const scrollListenerRef = useRef<any>(null);
  const offsetRef = useRef<number>(0);
  const loadingRef = useRef<boolean>(false);
  const searchTextRef = useRef<string>("");

  const [getSites, { data: Sites, loading: siteLoading, error }] = useSitesLazyQuery();

  useEffect(() => {
    loadSites(0, "");
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      // Arama değiştiğinde offset'i sıfırla ve datayı temizle
      offsetRef.current = 0;
      setHasMore(true);
      setSitesData([]); // Eski datayı temizle
      searchTextRef.current = searchText;
      loadSites(0, searchText);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText]);

  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };

  const loadSites = (currentOffset: number, search: string) => {
    // console.log("loadSites called with offset:", currentOffset, "search:", search);

    const whereClause = search ? { name_MATCHES: `(?i).*${escapeRegExp(search)}.*` } : undefined;

    const options = search
      ? {
          sort: [
            {
              createdAt: SortDirection.Asc,
            },
          ],
        }
      : {
          sort: [
            {
              createdAt: SortDirection.Asc,
            },
          ],
          limit: 10,
          offset: currentOffset,
        };

    getSites({
      variables: {
        where: whereClause,
        options: options,
      },
    });
  };

  const handleScroll = (event: any) => {
    const target = event.target;
    const scrollTop = target.scrollTop;
    const scrollHeight = target.scrollHeight;
    const clientHeight = target.clientHeight;

    // console.log("Scroll event:", {
    //   scrollTop,
    //   scrollHeight,
    //   clientHeight,
    //   hasMore,
    //   loading: loadingRef.current,
    //   offset: offsetRef.current,
    //   searchText: searchTextRef.current,
    // });

    if (searchTextRef.current) {
      return;
    }

    // Scroll'un sonuna yaklaştığında yeni data yükle (sadece arama yoksa)
    if (scrollTop + clientHeight >= scrollHeight - 50 && !loadingRef.current && hasMore) {
      loadingRef.current = true;
      const newOffset = offsetRef.current + 10;
      offsetRef.current = newOffset;
      loadSites(newOffset, searchTextRef.current);
    }
  };

  const attachScrollListener = () => {
    // Önceki listener'ı temizle
    if (scrollListenerRef.current) {
      scrollListenerRef.current.removeEventListener("scroll", handleScroll);
    }

    // Yeni listener ekle
    setTimeout(() => {
      const panel = dropdownRef.current?.getOverlay();
      if (panel) {
        const itemsWrapper = panel.querySelector(".p-dropdown-items-wrapper");
        if (itemsWrapper) {
          // console.log("Scroll listener attached");
          itemsWrapper.addEventListener("scroll", handleScroll);
          scrollListenerRef.current = itemsWrapper;
        }
      }
    }, 100);
  };

  const detachScrollListener = () => {
    if (scrollListenerRef.current) {
      scrollListenerRef.current.removeEventListener("scroll", handleScroll);
      scrollListenerRef.current = null;
    }
  };

  useEffect(() => {
    loadingRef.current = siteLoading;
  }, [siteLoading]);

  useEffect(() => {
    if (Sites?.sites) {
      // console.log("Sites received:", {
      //   count: Sites.sites.length,
      //   currentOffset: offsetRef.current,
      //   firstSite: Sites.sites[0]?.name,
      // });

      if (Sites.sites.length < 10) {
        setHasMore(false);
      }

      // Sadece ilk yükleme (offset=0) veya arama sonrası (sitesData boş) ise replace et
      // Aksi halde mevcut datanın sonuna ekle
      setSitesData((prev) => {
        if (offsetRef.current === 0 || prev.length === 0) {
          // console.log("Replacing data");
          return Sites.sites;
        } else {
          // console.log("Appending data, prev length:", prev.length);
          return [...prev, ...Sites.sites];
        }
      });

      loadingRef.current = false;
    }
  }, [Sites]);

  useEffect(() => {
    return () => {
      detachScrollListener();
    };
  }, []);

  const handleFilterChange = (value: string) => {
    // console.log("Filter changed:", value);
    setFilterValue(value); // inputta görünen text
    setSearchText(value); // query için kullanılan text (debounce’lu useEffect kullanıyor)
  };

  const renderFilterTemplate = (options: any) => {
    return (
      <div className="p-dropdown-filter-container">
        <InputText
          value={filterValue}
          onChange={(e) => handleFilterChange(e.target.value)}
          placeholder={t("Search") as string}
          className="p-inputtext p-component w-full"
        />
      </div>
    );
  };

  return (
    <div className="col-4 p-0 mb-4">
      <Dropdown
        ref={dropdownRef}
        value={selectedSite}
        onChange={(e) => {
          setSelectedSite(e.value);
          onChange(e.value);
        }}
        options={sitesData}
        optionLabel="name"
        filter
        filterTemplate={renderFilterTemplate}
        onShow={attachScrollListener}
        onHide={() => {
          detachScrollListener();
          setFilterValue("");
          setSearchText("");
        }}
        placeholder={t("Select a Site")}
        className="w-full"
        emptyFilterMessage={siteLoading ? t("Loading...") : t("No sites found")}
      />
    </div>
  );
};
