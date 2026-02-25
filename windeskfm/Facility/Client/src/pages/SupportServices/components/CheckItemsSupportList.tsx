import { t } from "i18next";
import { ProgressSpinner } from "primereact/progressspinner";
import { ScrollPanel } from "primereact/scrollpanel";
import React, { useMemo } from "react";
import { useAppSelector } from "../../../app/hook";

import { useCheckItemsQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";

interface Params {
  selectedCheckList: any;
  setSelectedCheckList: React.Dispatch<React.SetStateAction<any>>;
}
export const CheckItemSupportList = ({ selectedCheckList, setSelectedCheckList }: Params) => {
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useCheckItemsQuery({
    variables: {
      where: {
        isDeleted: false,
        key: selectedCheckList?.key, //todo this will be the key of the selected checklist
      },
      checkListMainsWhere2: {
        realm: auth.auth.realm,
      },
      includesOfCheckItemsWhere2: {
        isDeleted: false,
      },
    },
  });

  const checkItemsMapped = (checkItem: any) => {
    return checkItem?.checkListMains?.length > 0
      ? checkItem?.checkListMains?.[0]?.parentOfCheckList?.[0]?.includesOfCheckItems
      : [];
  };
  const checkListDataMemorized = useMemo(() => checkItemsMapped(data), [data]);

  return (
      <div>

        <div className="flex-column">

          <div className="font-light mb-2">{selectedCheckList?.description}</div>        <ScrollPanel style={{ width: "100%", height: "100%" }}>
          {checkListDataMemorized.length > 0 ? (
            checkListDataMemorized?.map((checkItem: any) => {
              return (
                <div className="border-round-s my-1 mx-2 shadow-1 p-3 " key={checkItem?.key}>
                  {checkItem?.name}
                </div>
              );
            })
          ) : loading ? (
            <ProgressSpinner />
          ) : error ? (
            <p>{t("Error...")}</p>
          ) : (
            <p>{t("There is no check item in this list.")}</p>
          )}
        </ScrollPanel>
      </div>
    </div>
  );
};
