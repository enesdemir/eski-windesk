import React, { useState, useEffect } from "react";
import { Dropdown } from "primereact/dropdown";
import { Skeleton } from "primereact/skeleton";
import { useTranslation } from "react-i18next";

const VirtualScrollDropDown = ({
  selectedItem,
  size,
  limit,
  onChange,
  loading,
  setLoading,
  getLazyItems,
  style,
}: any) => {
  const [lazyItems, setLazyItems] = useState<any[]>([]);
  const [usePage,setUsePage] = useState<number[]>([]);
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    if (size > 0) {
      let _lazyItems = Array.from({ length: size });
      getLazyItems(0).then((res: any) => {
        let children = res.children;

        for (let i = 0; i < children.length; i++) {
          _lazyItems[i] = { ...children[i], label: children[i].email };
        }

        setLazyItems([..._lazyItems]);
        setLoading(false);
        setUsePage(prev=>[...prev,0]);
      });
    }
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps

  const onLazyLoad = (event: any) => {
    if (lazyItems.length === 0) return;
    if (lazyItems[event.last-1] === undefined) {
      setLoading(true);

      const last = event.last;

      let page = Math.floor(last / limit);
      if(usePage.includes(page)) {
        setLoading(false)
        return
      };

      getLazyItems(page).then((res: any) => {
        let children = res.children;
        if (children.length > 0) {
          let _lazyItems: any = [...lazyItems];
          const startIndex = page * limit;
          let endIndex = page * limit + limit;
          endIndex = endIndex > size ? size : endIndex;
          for (let i = startIndex; i < endIndex; i++) {
            _lazyItems[i] = {
              ...children[i - startIndex],
              label: children[i - startIndex].email,
            };
          }

          setLazyItems([..._lazyItems]);
          setLoading(false);
        }
      });
    }
    else if (lazyItems[event.first] === undefined) {
      
      setLoading(true);
      
      const first = event.first;
      
      let page = Math.floor(first / limit);

      if(usePage.includes(page)) {
        setLoading(false)
        return
      };

      getLazyItems(page).then((res: any) => {
        let children = res.children;
        if (children.length > 0) {
          let _lazyItems: any = [...lazyItems];
          const startIndex = page * limit;
          let endIndex = page * limit + limit;
          endIndex = endIndex > size ? size : endIndex;
          for (let i = startIndex; i < endIndex; i++) {
            _lazyItems[i] = {
              ...children[i - startIndex],
              label: children[i - startIndex].email,
            };
          }

          setLazyItems([..._lazyItems]);
          setLoading(false);
        }
      });
    }
  };

  return (
    <Dropdown
      style={style}
      value={selectedItem}
      options={lazyItems}
      onChange={onChange}
      virtualScrollerOptions={{
        lazy: true,
        onLazyLoad: onLazyLoad,
        itemSize: 38,
        showLoader: true,
        loading: loading,
        loadingTemplate: (options) => {
          return (
            <div
              className="flex align-items-center p-2"
              style={{ height: "38px" }}
            >
              <Skeleton width={options.even ? "60%" : "50%"} height="1rem" />
            </div>
          );
        },
      }}
      emptyMessage={t("No Data Found")}
      placeholder="Select Item"
    />
  );
};

export default VirtualScrollDropDown;
