import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { useDefaultWorkspaceWorkflowStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { DefaultWorkspaceWorkflowStatesQuery } from "@/graphql/types/workorder.generalTypes";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  taskType?: string;
  userId?: string;
}

type StateNode = {
  id: string;
  name: string;
  referenceId: number;
};

type IssueType = {
  parentOfWorkingStatesConnection: {
    edges: { node: { parentOfStatesConnection?: { edges: { node: any }[] } } }[];
  };
  parentOfDoneStatesConnection: {
    edges: { node: { parentOfStatesConnection?: { edges: { node: any }[] } } }[];
  };
  parentOfDeferredStatesConnection: {
    edges: { node: { parentOfStatesConnection?: { edges: { node: any }[] } } }[];
  };
  parentOfCancelledStatesConnection: {
    edges: { node: { parentOfStatesConnection?: { edges: { node: any }[] } } }[];
  };
};

const CustomDefaultWorkspaceStates = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  taskType,
  userId,
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useDefaultWorkspaceWorkflowStatesQuery({
    notifyOnNetworkStatusChange: true,
    fetchPolicy: "cache-first",
    nextFetchPolicy: "cache-first",
    variables: {
      where: {
        isDeleted: false,
        isDefaultOfUsersConnection_SOME: {
          node: {
            isDeleted: false,
            referenceId: userId,
          },
          edge: {
            isDeleted: false,
          },
        },
      },
      workflowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfWorkFlowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          taskTypeConnection_SOME: {
            node: {
              code: taskType,
            },
          },
        },
      },
      parentOfWorkingStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      parentOfStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfDoneStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      parentOfStatesConnectionWhere3: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfDeferredStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfStatesConnectionWhere4: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfCancelledStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfStatesConnectionWhere5: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const mappedData = (data: DefaultWorkspaceWorkflowStatesQuery) => {
    if (!data?.workSpaces?.[0]?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges.length)
      return [];

    const states: StateNode[] = [];

    data?.workSpaces?.forEach((workSpace) => {
      workSpace.workflowsConnection.edges.forEach((workflowEdge) => {
        workflowEdge.node.parentOfWorkFlowsConnection.edges.forEach((issueEdge) => {
          const issue = issueEdge.node as IssueType;

          const connections = [
            "parentOfWorkingStatesConnection",
            "parentOfDoneStatesConnection",
            "parentOfDeferredStatesConnection",
            "parentOfCancelledStatesConnection",
          ];

          connections.forEach((conn) => {
            issue[conn as keyof IssueType]?.edges.forEach((stateEdge) => {
              stateEdge.node.parentOfStatesConnection?.edges.forEach((state) => {
                states.push(state.node as StateNode);
              });
            });
          });
        });
      });
    });

    return states;
  };

  const memoizedData = useMemo(() => (data ? mappedData(data) : []), [data]);
  //önceden Type'lar tek düşünülüp meorizedData ile tüm status'lar çekilmiş
  //Status'larda aynı referenceId'ye sahip birden fazla kayıt olabiliyor. Bu yüzden uniqueByReferenceIdMemorizedData adında yeni bir dizi oluşturup, referenceId'ye göre benzersiz kayıtlar alınıyor.

  const uniqueByReferenceIdMemorizedData = Array.from(
    new Map(memoizedData.map((item) => [item.referenceId, item])).values(),
  );

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            className={required}
            options={uniqueByReferenceIdMemorizedData}
            // options={memoizedData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomDefaultWorkspaceStates;
