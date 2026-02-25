import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { PickList } from "primereact/picklist";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateCheckListCheckItemRelationMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import { useCheckItemsLazyQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import useToast from "../../../hooks/useToast";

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
  isRequired: boolean;
}

interface Params {
  showCheckItemPickList: boolean;
  setShowCheckItemPickList: React.Dispatch<React.SetStateAction<boolean>>;
  assignedCheckItems: any;
  selectedCheckList: any;
  handleGetCheckItems: any;
}

const CheckItemPickList = ({
  showCheckItemPickList,
  setShowCheckItemPickList,
  assignedCheckItems,
  selectedCheckList,
  handleGetCheckItems,
}: Params) => {
  const [checkItems, setCheckItems] = useState<Node[]>([]);
  const [allCheckItems, setAllCheckItems] = useState<Node[]>([]);
  const [selectedCheckItems, setSelectedCheckItems] = useState<Node[]>([]);
  const [showRequiredInfo, setShowRequiredInfo] = useState(false);
  const [selectedRequired, setSelectedRequired] = useState(false);
  const [selectedMoveToTargetItem, setSelectedMoveToTargetItem] = useState<Node[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  // const [lazyParams, setLazyParams] = useState({
  //   first: 0,
  //   rows: 100,
  //   page: 0,
  //   orderByColumn: ["name"],
  //   sortField: null || undefined,
  //   sortOrder: 1,
  // });
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const requiredValues = [
    { name: "Required", value: true },
    { name: "Not Required", value: false },
  ];

  const [getCheckItems, { data: checkItemData, loading: checkItemLoading, error: checkItemError }] =
    useCheckItemsLazyQuery({
      fetchPolicy: "no-cache",
    });

  console.log("checkListData", checkItemData);

  const handlegetCheckItems = () => {
    getCheckItems({
      variables: {
        // options: {
        //   limit: 10,
        //   offset: 0,
        // },
      },
    })
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
        console.log("res", res);
        console.log("assignedCheckItems", assignedCheckItems);

        let checkItems = res.data.checkItems[0].parentOfCheckItems;

        let filteredItems = checkItems.filter((item: any) => {
          return !assignedCheckItems.some((assignedItem: any) => assignedItem.id === item.id);
        });

        setCheckItems(filteredItems);
        setAllCheckItems(res.data.checkItems[0].parentOfCheckItems);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    handlegetCheckItems();
  }, []);

  const [createCheckListCheckItemRelationMutation, { loading: checkListLoading, error: checkListError }] =
    // useCreateCheckListCheckItemRelationMutation({
    //     variables: {
    //       createCheckItemRelationInput: {
    //         id: null,
    //         labels: null,
    //         checkItems: [
    //           {
    //             id: null,
    //             labels: null,
    //             props: null,
    //           },
    //         ],
    //       },
    //     },
    //   });
    useCreateCheckListCheckItemRelationMutation();

  // useEffect(() => {
  //   setSelectedCheckItems(assignedCheckItems);
  // }, [assignedCheckItems]);

  const onMoveToTarget = async (event: any) => {
    console.log("event", event);

    setShowRequiredInfo(true);
    setSelectedMoveToTargetItem(event.value);
    // setSelectedCheckItems((prev: any) => [...prev, ...event.value]);
    // setCheckItems((prev: any) => prev.filter((item: any) => !event.value.includes(item)));
  };

  const onMoveToSource = async (event: any) => {
    setSelectedCheckItems((prev: any) => prev.filter((item: any) => !event.value.includes(item)));

    setCheckItems((prev: any) => [...prev, ...event.value]);
  };

  const sourceItemTemplate = (item: any) => {
    return (
      <div className="item">
        <div className="list-detail">
          <h5 className="mb-2">{item.name}</h5>
        </div>
      </div>
    );
  };

  const targetItemTemplate = (item: any) => {
    return (
      <div className="item">
        <div className="list-detail">
          <h5 className="mb-2">{item.name}</h5>
        </div>
      </div>
    );
  };

  // const filterTemplate = (event: any, options: any) => {
  //   return (
  //     <span className="p-input-icon-left" style={{ width: "100%" }}>
  //       <i className="pi pi-search" />
  //       <InputText
  //         style={{ width: "100%" }}
  //         onKeyDown={handleKeyDown}
  //         onChange={handleChange}
  //         placeholder={t("Search")}
  //       />
  //     </span>
  //   );
  // };

  // const handleKeyDown = async (e: any) => {
  //   if (e.key === "Enter") {
  //     e.preventDefault();
  //     let _searchKey = await e.target.value;
  //     UserService.findSearchGroups({
  //       page: 1,
  //       limit: 100,
  //       orderBy: "ASC",
  //       // orderByColumn: "name",
  //       searchColumn: "search",
  //       searchString: _searchKey,
  //     })
  //       .then((response) => {
  //         console.log(response.data);

  //         // setGroups(response.data.groups);
  //         _searchKey = "";
  //       })
  //       .catch((err) => {
  //         toast?.current?.show({
  //           severity: "error",
  //           summary: t("Error"),
  //           detail: err.response ? err.response.data.message : err.message,
  //           life: 3000,
  //         });
  //       });
  //   }
  // };

  // const handleChange = (e: any) => {
  //   if (e.target.value === "") {
  //     // getGroups();
  //   }
  // };

  const onSubmit = () => {
    console.log("selectedCheckItems", selectedCheckItems);

    let willAssignItems = selectedCheckItems.filter((item: any) => {
      return !assignedCheckItems.some((assignedItem: any) => assignedItem.id === item.id);
    });
    console.log("willAssignItems", willAssignItems);

    let params = willAssignItems.map((item: any) => {
      return {
        id: item.id,
        labels: item.labels,
        props: {
          isRequired: item.isRequired,
        },
      };
    });

    let newItems: any = {};

    newItems = {
      createCheckItemRelationInput: {
        id: selectedCheckList.id,
        labels: selectedCheckList.labels,
        checkItems: params,
      },
    };

    setLoading(true);
    createCheckListCheckItemRelationMutation({ variables: newItems })
      .then((res) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check Items Added"),
          life: 3000,
        });
        setLoading(false);
        setShowCheckItemPickList(false);
        handleGetCheckItems();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const renderFooterRequired = () => {
    return (
      <div id="ClientComponentFormFooterEditBox">
        <Button
          label={t("Save")}
          icon="pi pi-check"
          id="ClientComponentFormFooterEditSaveBtn"
          onClick={() => {
            console.log("selectedMoveToTargetItem", selectedMoveToTargetItem);
            let checkItem = selectedMoveToTargetItem;
            checkItem[0].isRequired = selectedRequired;
            console.log("checkItem", checkItem);

            setSelectedCheckItems((prev: any) => [...prev, ...checkItem]);
            setCheckItems((prev: any) => prev.filter((item: any) => !checkItem.includes(item)));
            setShowRequiredInfo(false);
            setSelectedRequired(false);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="ClientComponentFormFooterEditBox">
        <Button
          id="ClientComponentFormFooterEditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowCheckItemPickList(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          id="ClientComponentFormFooterEditSaveBtn"
          onClick={onSubmit}
          autoFocus
        />
      </div>
    );
  };

  return (
    <>
      <Dialog
        header={t("Check Item List")}
        visible={showCheckItemPickList}
        style={{ width: "60vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setShowCheckItemPickList(false);
        }}
      >
        <div className="card mt-2">
          <PickList
            source={checkItems}
            target={selectedCheckItems}
            sourceItemTemplate={sourceItemTemplate}
            targetItemTemplate={targetItemTemplate}
            sourceHeader={t("Check Item Name")}
            targetHeader={t("Check Item Name")}
            sourceStyle={{ height: "342px" }}
            targetStyle={{ height: "342px" }}
            onMoveToTarget={onMoveToTarget}
            onMoveToSource={onMoveToSource}
            filterBy="name"
            sourceFilterPlaceholder={t("Search")}
            targetFilterPlaceholder={t("Search")}
            showSourceControls={false}
            showTargetControls={false}
          />
        </div>
        <Dialog
          header={t("Check Item Required Info")}
          visible={showRequiredInfo}
          style={{ width: "20vw" }}
          footer={renderFooterRequired}
          onHide={() => {
            setShowRequiredInfo(false);
          }}
          closable={false}
        >
          <div className="field col-12 md:col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Required Type")}</h5>
            <Dropdown
              value={selectedRequired}
              optionLabel="name"
              optionValue="value"
              placeholder={t("Select")}
              options={requiredValues}
              onChange={(e) => setSelectedRequired(e.value)}
              style={{ width: "100%" }}
              emptyMessage={t("No Data Found")}
            />
          </div>
        </Dialog>
      </Dialog>
    </>
  );
};

export default React.memo(CheckItemPickList);
