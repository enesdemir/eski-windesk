import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { useWorkSpaceWorkFlowsQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";

interface Params {
  errors?: any;
  control?: any;
  setValue?: any;
  selectedUpdateSLA: any;
}
const BlockStateForm = ({ control, errors, setValue, selectedUpdateSLA }: Params) => {
  const [data, setData] = useState<any>(selectedUpdateSLA);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  const {
    data: stateData,
    loading,
    error,
  } = useWorkSpaceWorkFlowsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        id: selectedUpdateSLA?.parentOfWorkFlow?.[0]?.id,
      },
      parentOfStatesWhere2: {
        isDeleted: false,
      },
      parentOfStatesWhere3: {
        isDeleted: false,
      },
      parentOfStatesWhere4: {
        isDeleted: false,
      },
      parentOfStatesWhere5: {
        isDeleted: false,
      },
    },
  });

  const newWorkFlowStates = (data: any) => {
    if (!data?.workSpaceWorkFlows.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows.map((item: any) => {
      Object.values(item).map((parentState) => {
        if (Array.isArray(parentState)) {
          parentState.map((state) => {
            if (state.hasOwnProperty("parentOfStates") && Array.isArray(state.parentOfStates)) {
              states = states.concat(state.parentOfStates.map((state: any) => ({ id: state.id, name: state.name })));
            }
          });
        }
      });
    });
    return states;
  };

  const memorizedWorkFlowStates = useMemo(() => newWorkFlowStates(stateData), [stateData]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "blockStatesConnection") {
          let blockStates = data[key]?.edges?.map((item: any) => {
            return {
              id: item?.node?.id,
              name: item?.node?.name,
            };
          });
          let blockStatesIDs = blockStates.map((item: any) => item.id);

          // blockStatesIDs = blockStatesIDs.map(String);
          if(memorizedWorkFlowStates.length >0)    {
            setValue("blockStates", blockStatesIDs);
          }     
        }
      });
  }, [data, memorizedWorkFlowStates]);

  return (
    <>
      <div className="formgrid grid" id="ClientComponentFormGrid">
        <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
          <h5
            className="text-sm font-medium line-height-1"
            style={{ marginBottom: "0.5em" }}
            id="ClientComponentFormNameTitle"
          >
            {t("Pause States")}
          </h5>
          <Controller
            name="blockStates"
            control={control}
            render={({ field }) => (
              <MultiSelect
                display="chip"
                optionLabel="name"
                optionValue="id"
                value={field.value || []}
                options={memorizedWorkFlowStates || []}
                onChange={(e) => {
                  field.onChange(e.value);
                }}
                style={{ width: "100%" }}
                placeholder={t("Select")}
                filter
                defaultValue={[]}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.blockStates?.message}</p>
        </div>
      </div>
    </>
  );
};

export default BlockStateForm;
