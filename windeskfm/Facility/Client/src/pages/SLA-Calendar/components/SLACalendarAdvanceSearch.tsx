import React, { useState } from "react";
// import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import { SignumAdvanceSearch } from "@windesk/windeskui";

interface Params {
  handleGlobalReset: () => void;
  setSearchKey: (searchKey: string) => void;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export function SLACalendarAdvanceSearch({ handleGlobalReset, setSearchKey, visible = false, setVisible }: Params) {
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();

      if (globalFilterValue !== "") {
        setSearchKey(globalFilterValue);
      } else {
        handleGlobalReset();
      }
    }
  };

  return (
    <div>
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        relationalSearch={relationalSearch}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
}
