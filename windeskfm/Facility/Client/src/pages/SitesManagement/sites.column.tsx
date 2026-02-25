import { Button } from "primereact/button";
import { createSearchParams, useNavigate } from "react-router-dom";

import { IColumn } from "@/interfaces/signumTable";
import useSelectWorkSpace from "@/hooks/useSelectWorkSpace";
import { useAppSelector } from "@/app/hook";

export const columns: IColumn[] = [
  {
    field: "select",
    header: "Select",
    style: { width: "5em" },
    template: (rowsData: any, dataIndex: number) => {
      const navigate = useNavigate();
      const { selectWorkSpace } = useSelectWorkSpace();
      return (
        <>
          <Button
            icon="pi pi-sign-in"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              navigate({
                pathname: `${rowsData.id}`,
                search: createSearchParams({
                  id: rowsData.id,
                  name: rowsData.name,
                  type: "WorkSpace",
                  wsId: rowsData.id,
                  wsKey: rowsData.key,
                }).toString(),
              });
              selectWorkSpace(rowsData.id);
            }}
          />
        </>
      );
    },
  },
  {
    field: "name",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        workSpacesWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        workSpacesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  // {
  //   field: "default",
  //   header: "Default",
  //   style: { width: "5em" },
  //   template: (rowsData: any, dataIndex: number) => {
  //     const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  //     return (
  //       <>
  //         {rowsData.id === defaultWorkSpace?.id ? (
  //           <i className="pi pi-thumbs-up-fill" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
  //         ) : (
  //           <i className="pi pi-thumbs-up" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
  //         )}
  //       </>
  //     );
  //   },
  //   align: "center",
  // },
];
