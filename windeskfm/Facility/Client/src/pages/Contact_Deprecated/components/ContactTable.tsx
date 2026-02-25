import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import ContactService from "../../../services/contact";
import ContactForm from "../forms/ContactForm";
import { ContactAdvanceSearch } from "./ContactAdvanceSearch";
import { ContactExport } from "./ContactExport";
import { ContactImport } from "./ContactImport";
import { useGetAllContactsQuery } from "../../../graphql/queries/facility/contactAll.queries.general.hooks";

interface Node {
  id: string | number;
  company: string;
  country: String;
  department: String;
  description: string;
  email: string;
  familyName: string;
  tag: any;
  givenName: string;
  name: string;
  organizationCode: string;
  phone: string;
  postalBox: string;
  postalCode: string;
  stateRegion: string;
  street: string;
  town: string;
  cantDeleted?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
  key?: string;
  realm?: string;
  children?: Node[];
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  value?: any;
  rows?: any;
  andleFind?: any;
  handleFind?: any;
  loading?: boolean;
  ref?: any;
  onPage?: any;
  onSort?: any;
  first?: any;
  totalRecords?: any;
  sortField?: any;
  sortOrder?: any;
  selection?: any;
  onSelectionChange?: any;
  children?: any;
  currentPageReportTemplate?: any;
  onColumnToggle?: any;
  handleColumnSelect?: any;
  filterMatchModeOptions?: any;
  onFilterApplyClick?: any;
  onFilterClear?: any;
}

export const ContactTable = React.forwardRef(({ children }: Params, ref: React.Ref<any>) => {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });
  const { t } = useTranslation(["common"]);
  const [contactsData, setContactsData] = useState<Node[]>([]);

  let emptyContact = {
    id: "",
    company: "",
    country: "",
    department: "",
    description: "",
    email: "",
    familyName: "",
    givenName: "",
    name: "",
    organizationCode: "",
    phone: "",
    postalBox: "",
    postalCode: "",
    stateRegion: "",
    street: "",
    tag: [],
    town: "",
  };

  const columns = [
    { field: "country", header: t("Country") },
    { field: "department", header: t("Department") },
    { field: "description", header: t("Description") },
    { field: "organizationCode", header: t("Organization Code") },
    { field: "postalBox", header: t("Postal Box") },
    { field: "postalCode", header: t("Postal Code") },
    { field: "stateRegion", header: t("State Region") },
    { field: "street", header: t("Street") },
    { field: "tag", header: t("Tag") },
    { field: "town", header: t("Town") },
  ];

  const dtRef = useRef<any>(null);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [exportDia, setExportDia] = useState(false);
  const [contactCounts, setContactCounts] = useState(0);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [contact, setContact] = useState(emptyContact);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isUpdate, setIsUpdate] = useState<boolean>(false);
  const { toast } = useToast();
  const [searchKey, setSearchKey] = useState<string>("");
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [importDia, setImportDia] = useState<boolean>(false);
  const [selectedData, setSelectedData] = useState(null);
  const [selectedDataKeys, setSelectedDataKeys] = useState([]);
  const [selectedDataIDs, setSelectedDataIDs] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("");
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false); //todo apply to other advance search components

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  useEffect(() => {
    contactDataRefetch();
    setSelectedData(null);
    setSelectedDataKeys([]);
  }, [lazyParams]);

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const sortable = (count: number) => {
    if (count > 10000) {
      setIsSortable(false);
    } else {
      setIsSortable(true);
    }
  };

  //! get all contact data from graphql
  const {
    data: contactData,
    loading: contactDataLoading,
    error: contactDataError,
    refetch: contactDataRefetch,
  } = useGetAllContactsQuery({
    variables: {
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },
    },
  });

  const memoizedContactData = useMemo(() => {
    return (
      // contactData?.contactMains.flatMap((parentOfContacts) =>
      //   parentOfContacts.parentOfContacts.map((contact) => ({
      //     id: contact?.id || "",
      //     name: contact?.name || "",
      //     isDeleted: contact?.isDeleted || false,
      //     company: contact?.company || "",
      //     country: contact?.country || "",
      //     createdBy: contact?.createdBy || "",
      //     email: contact?.email || "",
      //     givenName: contact?.givenName || "",
      //     familyName: contact?.familyName || "",
      //     phone: contact?.phone || "",
      //     department: contact?.department || "",
      //     description: contact?.description || "",
      //     organizationCode: contact?.organizationCode || "",
      //     postalBox: contact?.postalBox || "",
      //     postalCode: contact?.postalCode || "",
      //     stateRegion: contact?.stateRegion || "",
      //     street: contact?.street || "",
      //     tag: contact?.tag || [],
      //     town: contact?.town || "",
      //     canDelete: contact?.canDelete || false,
      //     isActive: contact?.isActive || true,
      //     key: contact?.key,
      //   })),
      // ) ?? []
      []
    );
  }, [contactData]);

  const contactDataLength = useMemo(() => {
    // return contactData?.contactMains.map(
    //   (parentOfContactsConnection) => parentOfContactsConnection.parentOfContactsConnection.totalCount,
    // );
  }, [contactData]);

  useEffect(() => {
    setContactsData(memoizedContactData);
  }, [memoizedContactData]);

  //! Edit
  const handleEdit = (rowData: any) => {
    setIsUpdate(true);
    setEditDia(true);
    setSelectedNodeKey(rowData.key);
    setSelectedNodeId(rowData?.id);
  };

  //! Delete
  const handleDelete = (rowData: any) => {
    setContact(rowData);
    setDelDia(true);
  };

  const handleDeleteAll = () => {
    setDelAllDia(true);
  };
  //! Find in the Page
  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["email", "name", "surname", "phone", "company", ...selectedColumns.map((column: any) => column.field)],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(contactsData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        setSearchKey(_searchKey);
        let results = fuse.search(_searchKey);
        setContactCounts(results.length);
        let _data = results.map((result: any) => result.item);
        setContactsData(_data);
      }
    }
  };
  //! Reset
  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
    setSearchKey("");
    setIsSortable(false);
    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["name"],
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
    });
    setSelectedColumn("");
    contactDataRefetch();
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  //! Count
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} Contacts");
    return contactDataLoading === true ? "Loading..." : counts;
  };

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };

  //! Filter Apply
  const onFilterApplyClick = (e: any) => {
    let _searchKey = e.constraints.constraints[0].value;

    let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
    if (searchType === "STARTSWITH") {
      searchType = "STARTS WITH";
    }

    if (searchType === "ENDSWITH") {
      searchType = "ENDS WITH";
    }

    setColumnSearchKey(_searchKey);
    setSelectedColumn(e.field);
    setSearchType(searchType);
    setIsSortable(false);
  };

  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        id="ApplyBtn"
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: any) => {
    return (
      <Button
        id="ClearBtn"
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => {
          options.filterClearCallback();
          contactDataRefetch();
        }}
        className="p-button-text"
      />
    );
  };

  const tagTemplate = (rowData: any) => {
    return <span id="DataSpan">{rowData.tag.toString()}</span>;
  };

  const columnComponents = selectedColumns?.map((col: any, key: any) => {
    col.field = col.field.toString();
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        filter={col.field === "tag" ? false : true}
        filterField={col.field}
        sortable={col.field === "tag" ? false : isSortable}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });

  //!Delete Contact
  const deleteContact = () => {
    ContactService.remove(contact?.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Contact Deleted"),
          life: 3000,
        });
        setDelDia(false);
        setContact(emptyContact);
        contactDataRefetch(); //loadLazyData();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setDelDia(false);
        setContact(emptyContact);
        contactDataRefetch(); //loadLazyData();
      });
  };

  // allTypes is missing

  const deleteMultipleContact = () => {
    selectedDataIDs.forEach((id) => {
      ContactService.remove(id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Selected Contacts Deleted"),
            life: 3000,
          });
          setDelAllDia(false);
          setContact(emptyContact);
          contactDataRefetch(); //loadLazyData();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setDelAllDia(false);
          setContact(emptyContact);
          contactDataRefetch(); //loadLazyData();
        });
    });
    setSelectedDataIDs([]);
  };

  return (
    <>
      <SignumToolbar
        addTitle={t("Add Contact")}
        handleImport={() => setImportDia(true)}
        handleExport={() => setExportDia(true)}
        handleAdd={() => setAddDia(true)}
      />

      <div className="grid crud-demo" id="ContactGrid">
        <div className="col-12" id="ContactColumn">
          <div className="card" id="ContactCard">
            <ContactAdvanceSearch
              setData={setContactsData}
              setContactCounts={setContactCounts}
              setLoadingCount={setLoadingCount}
              setIsSortable={setIsSortable}
              getContact={contactDataRefetch}
              sortable={sortable}
              handleGlobalReset={handleReset}
              lazyParams={lazyParams}
              setSearchKey={setSearchKey}
              setLoading={setLoading}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />

            <div id="ContactListBox">
              <SignumDataTable
                title={t("Contact")}
                tableHeader={t("Contact List")}
                value={contactsData}
                rows={lazyParams.rows}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                handleFindInPageSearch={handleFindInPageSearch}
                handleReset={handleReset}
                loading={contactDataLoading}
                onPage={onPage}
                onSort={onSort}
                first={lazyParams.first}
                totalRecords={contactDataLength}
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                selection={selectedData}
                onSelectionChange={(e: any) => {
                  setSelectedData(e.value);
                  setSelectedDataKeys(e.value.map((item: any) => item?.key));
                  setSelectedDataIDs(e.value.map((item: any) => item?.id));
                }}
                currentPageReportTemplate={countTemplate()}
                selectedColumns={selectedColumns}
                handleColumnSelect={() => setColumnShowDia(true)}
                ref={dtRef}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                sortable={isSortable}
                rowsPerPageOptions={[10, 25, 50]}
                onColumnToggle={onColumnToggle}
                handleDeleteAll={handleDeleteAll}
                isDeleteActive={selectedDataKeys.length >= 2 ? true : false}
              >
                {SignumColumn("email", t("E-mail"), "email", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("givenName", t("Name"), "givenName", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("familyName", t("Surname"), "familyName", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("phone", t("Phone"), "phone", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("company", t("Company"), "company", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}

                {children}
                {columnComponents}
              </SignumDataTable>
            </div>
          </div>
          <div id="MoreColumnsBox">
            <Dialog
              id="MoreColumnsDialog"
              header={t("More Columns")}
              visible={columnShowDia}
              style={{ width: "20vw" }}
              onHide={() => {
                setColumnShowDia(false);
              }}
              blockScroll
            >
              <MultiSelect
                id="SelectColumnMultiSelect"
                value={selectedColumns}
                options={columns}
                optionLabel="header"
                onChange={onColumnToggle}
                placeholder={t("Select Column")}
                style={{ width: "100%" }}
              />
            </Dialog>

            {contactsData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                delAllDia={delAllDia}
                setDelAllDia={setDelAllDia}
                handleDeleteItem={deleteContact}
                handleDeleteMultipleItems={deleteMultipleContact}
                itemName={contact?.name}
              />
            )}

            <ContactForm
              submitted={submitted}
              setSubmitted={setSubmitted}
              selectedNodeKey={selectedNodeKey}
              editDia={editDia}
              getContact={contactDataRefetch}
              setAddDia={setAddDia}
              setEditDia={setEditDia}
              isUpdate={isUpdate}
              setIsUpdate={setIsUpdate}
              addDia={addDia}
              selectedNodeId={selectedNodeId}
            />

            <ContactImport
              selectedNodeKey={selectedNodeKey}
              importDia={importDia}
              setImportDia={setImportDia}
              getContact={contactDataRefetch}
            />

            <ContactExport exportDia={exportDia} setExportDia={setExportDia} />
          </div>
        </div>
      </div>
    </>
  );
});
