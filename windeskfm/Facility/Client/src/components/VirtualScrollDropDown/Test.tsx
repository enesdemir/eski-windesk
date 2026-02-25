import React, { useEffect, useState } from "react";
import VirtualScrollDropDown from ".";
import ContactService from "../../services/contact";

const Test = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState(0);
  const limit = 100

  useEffect(() => {
    // contact size
    ContactService.getContactCounts().then((res: any) => {
      setSize(res.data.totalCount);
    });
  }, []);

  const onLazyItemChange = (e: any) => {
    setSelectedItem(e.value);
  };

  const getLazyItems = async (page: number) => {
    return ContactService.findAll({
      page: page,
      limit: limit,
      orderBy: "ASC",
      orderByColumn: [],
    }).then((res) => {
      return res.data;
    });
  };

  return (
    <div>
      <VirtualScrollDropDown
        selectedItem={selectedItem}
        size={size}
        onChange={onLazyItemChange}
        loading={loading}
        setLoading={setLoading}
        getLazyItems={getLazyItems}
        style={{ width: "100%" }}
        limit={limit}
      />
    </div>
  );
};

export default Test;
