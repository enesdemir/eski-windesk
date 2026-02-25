import { t } from "i18next";
import moment from "moment";
import { Column } from "primereact/column";
import { ContextMenu } from "primereact/contextmenu";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useRef, useState } from "react";

import { useAppSelector } from "../../../app/hook";
import { SignumGeneralDialog, SignumLoading, SignumTableOverlayPanel } from "../../../components/SignumComponents";
import { useEvaluateSchedulerOccurrenceDatesLazyQuery } from "../../../graphql/queries/workorder/schedulerOccurence.queries.hooks";
import { convertServerLocalDateTime, convertToUTCWithoutMutatingHours } from "../../../utils/timezone.utils";
import { SchedulerForm } from "../../MaintenancePlanning/forms/SchedulerForm";
import { SchedulerSupportForm } from "../forms/SchedulerSupportForm";

export const SchedulerSupportTable = ({
  schedulerData,
  selectedSupportPlanning,
  setSchedulerData,
  setSubmitted,
  setVisible,
  visible,
  workspace,
  startDate,
  endDate,
  editSchDia,
  setEditSchDia,
  addDia,
  setAddDia,
  startDateGeneral,
  endDateGeneral,
  editDia,
  setEditDia
}: any) => {
  const [selectedSchedulerData, setSelectedSchedulerData] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [selectedData, setSelectedData] = useState<any>(null);
  const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
  const selectedName = selectedSchedulerData?.name;
  const contextMenuRef = React.createRef<ContextMenu>();
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [refreshTable, setRefreshTable] = useState(false);
  let [modifiedData, setModifiedData] = useState<any[]>([]);

  const [fetchOccurencesEvaluation, { data, loading: occurenceLoading, error }] =
    useEvaluateSchedulerOccurrenceDatesLazyQuery({
      variables: {
        createSchedulerInput: selectedSchedulerData, // value for 'createSchedulerInput'
      },
    });
  if (occurenceLoading) {
    // Handle loading state
  }

  if (error) {
    // Handle error state
    console.error(error);
  }

  if (data) {
    // Handle data
    // console.log("daaaataaaaaa for occurence", data);
    // Access the result of your query from data.evaluateSchedulerOccurrenceDates
  }
  // const OccurrenceList = () => {
  //   const formattedData = (data?.evaluateSchedulerOccurrenceDates || []).map((dateString, rowIndex) => {
  //     const date = new Date(dateString);
  //     const formattedDate = moment.utc(date).format("DD/MM/YYYY - HH:mm "); // Adjust the format as needed

  //     return {
  //       rowNumber: rowIndex + 1,
  //       code: formattedDate,
  //     };
  //   });
  //   const addRowNumbers = (rowData: { rowNumber: any }, rowIndex: any) => {
  //     return <>{rowData.rowNumber}</>;
  //   };
  // const OccurrenceList = () => {
  //   const formattedData = (data?.evaluateSchedulerOccurrenceDates || []).map((dateString, rowIndex) => {
  //     const date = new Date(dateString);
  //     const formattedDate = moment(date).format("DD/MM/YYYY - HH:mm "); // Adjust the format as needed

  //     return {
  //       code: formattedDate,
  //     };
  //   }) .sort((a, b) => {
  //     const dateA = moment(a.code, "DD/MM/YYYY - HH:mm");
  //     const dateB = moment(b.code, "DD/MM/YYYY - HH:mm");
  //     return dateA.isAfter(dateB) ? 1 : -1;
  //   }).map((item, index) => ({ ...item, rowNumber: index + 1 }));
  //   const addRowNumbers = (rowData: { rowNumber: any }, rowIndex: any) => {
  //     return <>{rowData.rowNumber}</>;
  //   };
   const OccurrenceList = () => {
      const formattedData = (editDia ? selectedSchedulerData?.subSchedule || [] : data?.evaluateSchedulerOccurrenceDates || [])
        .map((dateString: any) => {
          const date = new Date(editDia ? dateString.oneTimeOccurrenceDateTime : dateString);
          const formattedDate = editDia ? moment(date).format("DD/MM/YYYY") : moment(date).format("DD/MM/YYYY - HH:mm ");
          return {
            code: editDia ? formattedDate + " - " + selectedSchedulerData.dailyOccurrenceTime : formattedDate,
          };
        })
        .sort((a: any, b: any) => {
          const dateA = moment(a.code, "DD/MM/YYYY - HH:mm");
          const dateB = moment(b.code, "DD/MM/YYYY - HH:mm");
          return dateA.isAfter(dateB) ? 1 : -1;
        }).map((item: any, index: any) => ({ ...item, rowNumber: index + 1 }));
      const addRowNumbers = (rowData: { rowNumber: any }, rowIndex: any) => {
        return <>{rowData.rowNumber}</>;
      };
    //---------------------------------/OccurenceList/------------------------

    return (
      <SignumGeneralDialog
        show={show}
        setShow={setShow}
        title={selectedName}
        dialogStyle={{ width: "30rem", overflow: "hidden" }}
      >
        {occurenceLoading ? (
          // Show a loading indicator while data is being fetched
          <SignumLoading></SignumLoading>
        ) : (
          // Display the DataTable when data is available
          <DataTable value={formattedData}>
            <Column body={addRowNumbers} header={t("Row Number")} className="flex justify-content-center "></Column>
            <Column field="code" header={t("Occurrences")}></Column>
            {/* Add more columns as needed */}
          </DataTable>
        )}
      </SignumGeneralDialog>
    );
  };
  //-------------------------------------/Menu Items/--------------------------
  const handleView = () => {
    fetchOccurencesEvaluation({
      variables: {
        createSchedulerInput: {
          startDate: moment(selectedSchedulerData?.startDate + " " + "00:00")
            .utc()
            .toISOString(true),
          endDate: moment(selectedSchedulerData?.endDate + " " + "00:00")
            .utc()
            .toISOString(true),
          workspace: {
            id: Number(defaultWorkSpace.id),
            labels: defaultWorkSpace.labels,
          },
          ...selectedSchedulerData,
        },
      },
    });
    setShow(true);
    setContextMenuVisible(false);
  };
  const handleEdit = () => {
    setEditSchDia(true);
    setVisible(true);
    setContextMenuVisible(false);
    if (editSchDia) {
    }
  };

  const handleDelete = (rowData: any) => {
    if (modifiedData) {
      const updatedData = modifiedData.filter((item: any) => item.uid !== rowData.uid);
      setModifiedData(updatedData); // Update modifiedData

      setSchedulerData(updatedData); // Update schedulerData

      setRefreshTable((prevState) => !prevState); // Toggle refresh
    }
  };

   const items = [
     {
       label: t("View"),
       command: () => {
         handleView();
       },
     },
     ...(!editDia
       ? [
         {
           label: t("Edit"),
           command: () => {
             handleEdit();
           },
         },
         {
           label: t("Delete"),
           command: () => {
             handleDelete(selectedSchedulerData);
           },
         },
       ]
       : []),
   ];
  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setSelectedSchedulerData(rowData)}
          menuItems={items}
        />
      </div>
    );
  };
  modifiedData = schedulerData.map((item: any) => ({
    ...item,
    //recurrenceType: item.recurrenceType.charAt(0).toUpperCase() + item.recurrenceType.slice(1).toLowerCase(),
    startDate: new Date(item.startDate).toLocaleDateString(),
    endDate: new Date(item.endDate).toLocaleDateString(),
  }));
  useEffect(() => {
    let modifiedDataV2: any[] = [];

    if (schedulerData) {
      // Check if schedulerData is not null or undefined
      modifiedDataV2 = Object.values(schedulerData).map((item: any) => ({
        ...item,
      }));
    }
    setModifiedData(modifiedDataV2);
  }, [schedulerData]);
  return (
    <>
      <ContextMenu model={items} ref={contextMenuRef} onHide={() => setContextMenuVisible(false)} />

      <DataTable
        key={refreshTable ? "refresh" : "no-refresh"} // Add a key to force re-render
        value={schedulerData}
        stripedRows
        tableStyle={{ minWidth: "50rem" }}
        contextMenuSelection={selectedData}
        onContextMenuSelectionChange={(e) => {
          setSelectedSchedulerData(e.value);
          setContextMenuVisible(true);
        }}
        emptyMessage={t("Scheduler Not Found")}
      >
        <Column field="name" header={t("Name")}></Column>
        <Column
          header={t("Period")}
          body={(rowData) => (
            <span>
              {t(rowData.recurrenceType.charAt(0).toUpperCase() + rowData.recurrenceType.slice(1).toLowerCase())}
            </span>
          )}
        ></Column>
        <Column
          body={(rowData) => <span>{moment(rowData.startDate).format("DD/MM/YYYY")}</span>}
          header={t("Start Date")}
        ></Column>
        <Column
          body={(rowData) => <span>{moment(rowData.endDate).format("DD/MM/YYYY")}</span>}
          header={t("End Date")}
        ></Column>{" "}
        <Column
          body={actionBodyTemplate}
          bodyStyle={{ overflow: "visible", textAlign: "start" }}
          exportable={false}
          filter={false}
          header={t("Process")}
        />
      </DataTable>
      <OccurrenceList />
      {editSchDia ? (
        <SchedulerForm
          editSchDia={editSchDia}
          setEditSchDia={setEditSchDia}
          selectedSchedulerData={selectedSchedulerData}
          schedulerData={schedulerData}
          setSchedulerData={setSchedulerData}
          setSubmitted={setSubmitted}
          setVisible={setVisible}
          visible={visible}
          workspace={workspace}
          startDateGeneral={startDateGeneral}
          endDateGeneral={endDateGeneral}
          addDia={addDia}
          setAddDia={setAddDia}
        ></SchedulerForm>
      ) : null}
      {!editSchDia ? (
        <SchedulerForm
          addDia={addDia}
          setAddDia={setAddDia}
          selectedSchedulerData={selectedSchedulerData}
          setSchedulerData={setSchedulerData}
          setSubmitted={setSubmitted}
          setVisible={setVisible}
          visible={visible}
          workspace={workspace}
          startDateGeneral={startDateGeneral}
          endDateGeneral={endDateGeneral}
          editSchDia={editSchDia}
          setEditSchDia={setEditSchDia}
        ></SchedulerForm>
      ) : null}
    </>
  );
};
