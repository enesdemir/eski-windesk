import { t } from "i18next";
import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../../../components/SignumComponents";
import useToast from "../../../../../hooks/useToast";

interface Params {
  handleGlobalReset: () => void;
  setSearchKey: (searchKey: string) => void;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export function DocumentAdvanceSearch({ handleGlobalReset, setSearchKey, visible = false, setVisible }: Params) {
  const { toast } = useToast();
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
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        relationalSearch={relationalSearch}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
}
