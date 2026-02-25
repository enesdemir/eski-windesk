import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumAdvanceSearch } from "../../../components/SignumComponents";

interface Params {
  setSearchKey: (searchKey: string) => void;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  handleGlobalReset: () => void;
}

export const SpareAdvanceSearch = ({ setSearchKey, visible = false, setVisible, handleGlobalReset }: Params) => {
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
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
};
