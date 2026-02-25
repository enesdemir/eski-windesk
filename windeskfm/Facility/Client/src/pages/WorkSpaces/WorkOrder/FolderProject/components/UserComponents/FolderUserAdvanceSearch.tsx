import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import { SignumAdvanceSearch } from "../../../../../../components/SignumComponents";

interface Node {
  id: string;
  assetIdentifier: string;
  barCode: string;
  description: string;
  installationDate: string;
  name: string;
  serialNo: string;
  tag: string[];
  tagNumber: string;
  warrantyDurationLabor: string;
  warrantyDurationParts: string;
  warrantyStartDate: string;
  cantDeleted: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
  label: string;
  nodeType: string;
  selectable: boolean;
  code: string;
}

interface Params {
  setData: any;
  setTotalCounts: any;
  setLazyParams: any;
  getUsers: (isClear?: boolean) => void;
  setSearchKey: (searchKey: string) => void;
  searchKey: string;
  advancedSearchKey: any;
  setAdvancedSearchKey: any;
  lazyParams: any;
  setSelectedColumn: React.Dispatch<React.SetStateAction<string>>;
  selectedWorkspaceId: string;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export const FolderUserAdvanceSearch = ({
  setData,
  setTotalCounts,
  setLazyParams,
  searchKey,
  setSearchKey,
  getUsers,
  advancedSearchKey,
  setAdvancedSearchKey,
  lazyParams,
  setSelectedColumn,
  selectedWorkspaceId,
  visible = false,
  setVisible,
}: Params) => {
  // const [lazyParams, setLazyParams] = useState({
  //   first: 0,
  //   rows: 10,
  //   page: 0,
  //   sortField: null || undefined,
  //   sortOrder: null,
  //   filters: {},
  // });

  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const schema = yup.object({});

  const {
    // register,
    // handleSubmit,
    // watch,
    // reset,
    // setValue,
    // formState: { errors },
    // control,
  } = useForm({
    defaultValues: {},
    resolver: yupResolver(schema),
  });

  // General Search

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "" || globalFilterValue !== "") {
        setSearchKey(globalFilterValue);

        setLazyParams((prev: any) => ({
          ...prev,
          first: 0,
          page: 0,
        }));
      } else if ((event.key === "Enter" || event.type === "click") && event.target.value === "") {
        //todo apply to other advance search components
        handleGlobalReset();
      }
    }
  };

  const handleGlobalReset = async () => {
    setSearchKey("");
    setGlobalFilterValue("");

    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      orderBy: "DESC",
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
      orderByColumn: ["updatedAt"],
    });
    setSelectedColumn("");
  };

  return (
    <div id="SearchComponentsBox">
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        isRelationalSearch={false}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
};
