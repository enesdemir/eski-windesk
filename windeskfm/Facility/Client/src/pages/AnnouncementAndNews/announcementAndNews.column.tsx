import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "title",
    header: "Title",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "content",
    header: "Content",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },

  {
    field: "type",
    header: "Type",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "image",
    header: "Image",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
    template: (rowData: any) => (
      <div
        style={{
          // display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          height: 60,
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {rowData.documentUrl ? (
            <img
              src={rowData.documentUrl}
              alt="Announcement"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span></span>
          )}
        </div>
        {/* {rowData.documentName && <span style={{ fontSize: 12, color: "#555" }}>{rowData.documentName}</span>} */}
      </div>
    ),
  },
];
