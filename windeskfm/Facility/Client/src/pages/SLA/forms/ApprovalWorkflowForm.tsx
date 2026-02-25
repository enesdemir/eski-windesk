import { yupResolver } from "@hookform/resolvers/yup";
import { OrderList } from "primereact/orderlist";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../app/hook";
import CustomWorkSpaceGroup from "../../../components/CustomWorkSpaceGroup/CustomWorkSpaceGroup";
import { SignumGeneralDialog } from "../../../components/SignumComponents";

interface Params {
  showApprovalWorkflowForm: boolean;
  setShowApprovalWorkflowForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedGroups?: any;
  setSelectedGroups?: any;
}

const ApprovalWorkflowForm = ({
  showApprovalWorkflowForm,
  setShowApprovalWorkflowForm,
  selectedGroups,
  setSelectedGroups,
}: Params) => {
  const [data, setData] = useState<any>({ approvarGroups: selectedGroups });
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const { t } = useTranslation(["common"]);

  const schema = yup.object({
    // name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {    
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "approvarGroups") {
          // let groups: any = [];
          // selectedGroups.map((item: any) => {
          //   groups.push(item?.id);
          // });
          setValue(key, selectedGroups);
        } 
        else {
          setValue(key, data[key]);
        }
      });
    
  }, [data]);
 
  const onSubmit = async (data: any) => {
    if (showApprovalWorkflowForm === true) {
      setShowApprovalWorkflowForm(false);
    }
  };

  const itemTemplate = (item: any) => {
    return (
      <div>
        <h5>{item.name} </h5>
      </div>
    );
  };

  return (
    <form>
      <SignumGeneralDialog
        title={showApprovalWorkflowForm === true ? t("Edit Approvar Group") : ""}
        show={showApprovalWorkflowForm === true ? showApprovalWorkflowForm : false}
        setShow={setShowApprovalWorkflowForm}
        dialogStyle={{ width: "40rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-12">
            <CustomWorkSpaceGroup
              fieldLabel="Approvar Groups"
              name="approvarGroups"
              placeholder={t("Select Groups")}
              control={control}
              errors={errors}
              workSpaceId={defaultWorkSpace.id}
              className="text-sm font-medium line-height-1"
              setSelectedGroups={setSelectedGroups}
            />
          </div>

          {selectedGroups?.length > 0 ? (
            <div className="field col-12 md:col-12">
              <OrderList
                value={selectedGroups}
                itemTemplate={itemTemplate}
                dragdrop
                onChange={(e) => {
                  setSelectedGroups(e.value);
                }}
                header={t("Selected Groups")}
              ></OrderList>
            </div>
          ) : null}
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default ApprovalWorkflowForm;
