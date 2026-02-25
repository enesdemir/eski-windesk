import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";

import useToast from "@/hooks/useToast";
import { useGetMainStatesOfWorkFlowCancelledQuery, useGetMainStatesOfWorkFlowDeferredQuery, useGetMainStatesOfWorkFlowDoneQuery, useGetMainStatesOfWorkFlowWorkingQuery, useGetReferenceIdOfWorkFlowQuery, useGetWorkSpaceWorkFlowStatesQuery, useWorkSpaceWorkFlowMainStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  workFlowId: string;
  mainStateId: string;  //workspae e bağlı ana state node larının id si (working, done, cancelled, deferred)
}

const CustomMainWorkflowStates = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  workFlowId,
  mainStateId
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);



 const { data:dataWorkSpaceWorkFlowStates, loading:loadingWorkSpaceWorkFlowStates, error: errorWorkSpaceWorkFlowStates } = useGetWorkSpaceWorkFlowStatesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
  where: {
    isCanceled: false,
    isDeleted: false,
    id: +workFlowId
  },
  parentOfMainStatesConnectionWhere2: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false
    }
  },
  parentOfStatesConnectionWhere2: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false
    }
  }
}
  });
  
  const workSpaceWorkFlowStates = (data: any) => {
    
    if (!data?.workSpaceWorkFlows?.[0]?.parentOfMainStatesConnection?.edges?.length) return [];

     let states: any = [];
     data?.workSpaceWorkFlows?.[0]?.parentOfMainStatesConnection?.edges?.map((mainState: any) => {
             mainState?.node?.parentOfStatesConnection?.edges?.map((state: any) => {
           states.push(state?.node?.referenceId)
      });
    })

    return states;
  }

  const memorizedWorkSpaceWorkFlowStates = useMemo(() => workSpaceWorkFlowStates(dataWorkSpaceWorkFlowStates), [dataWorkSpaceWorkFlowStates]);



  const { data, loading, error } = useGetReferenceIdOfWorkFlowQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        id: +workFlowId
      }
    },
  });



  const { data: dataStatesWorking, loading: loadingStatesWorking, error: errorStatesWorking } = useGetMainStatesOfWorkFlowWorkingQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        referenceId: data?.workSpaceWorkFlows?.[0]?.referenceId,
        id: data?.workSpaceWorkFlows?.[0]?.referenceId
      },
      parentOfWorkingStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      },
      parentOfStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      }
    }
  });

  

  

  const { data: dataStatesDone, loading: loadingStatesDone, error: errorStatesDone } = useGetMainStatesOfWorkFlowDoneQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        referenceId: data?.workSpaceWorkFlows?.[0]?.referenceId,
        id: data?.workSpaceWorkFlows?.[0]?.referenceId
      },
      parentOfDoneStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      },
      parentOfStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      }
    }
  });

  const { data: dataStatesCancelled, loading: loadingStatesCancelled, error: errorStatesCancelled } = useGetMainStatesOfWorkFlowCancelledQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        referenceId: data?.workSpaceWorkFlows?.[0]?.referenceId,
        id: data?.workSpaceWorkFlows?.[0]?.referenceId
      },
      parentOfCancelledStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      },
      parentOfStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      }
    }
  });

  const { data: dataStatesDeferred, loading: loadingStatesDeferred, error: errorStatesDeferred } = useGetMainStatesOfWorkFlowDeferredQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        referenceId: data?.workSpaceWorkFlows?.[0]?.referenceId,
        id: data?.workSpaceWorkFlows?.[0]?.referenceId
      },
      parentOfDeferredStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      },
      parentOfStatesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      }
    }
  });
   
  
  const newWorkFlowStatesWorking = (data: any) => {
    if (!data?.workSpaceWorkFlows?.[0]?.parentOfWorkingStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows?.[0]?.parentOfWorkingStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges.map((state: any) => {
      states.push({ id: state?.node?.referenceId, name: state?.node?.name })
    });
    return states;
  }

  const memorizedWorkFlowStateWorking = useMemo(() => newWorkFlowStatesWorking(dataStatesWorking), [dataStatesWorking]);
  const memorizedWorkFlowStateWorkingDifference = memorizedWorkFlowStateWorking.filter((item:any) => !memorizedWorkSpaceWorkFlowStates.includes(item.id)) ;
  

  const newWorkFlowStatesDone = (data: any) => {
    if (!data?.workSpaceWorkFlows?.[0]?.parentOfDoneStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows?.[0]?.parentOfDoneStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges.map((state: any) => {
      states.push({ id: state?.node?.referenceId, name: state?.node?.name })
    });
    return states;
  };
  const memorizedWorkFlowStateDone = useMemo(() => newWorkFlowStatesDone(dataStatesDone), [dataStatesDone]);
  const memorizedWorkFlowStateDoneDifference = memorizedWorkFlowStateDone.filter((item:any) => !memorizedWorkSpaceWorkFlowStates.includes(item.id)) ;
  
  console.log("memorizedWorkFlowStateDone", memorizedWorkFlowStateDone);
  console.log("memorizedWorkSpaceWorkFlowStates", memorizedWorkSpaceWorkFlowStates);
  console.log("memorizedWorkFlowStateDoneDifference", memorizedWorkFlowStateDoneDifference);


  const newWorkFlowStatesCancelled = (data: any) => {
    if (!data?.workSpaceWorkFlows?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges.map((state: any) => {
      states.push({ id: state?.node?.referenceId, name:state?.node?.name })
    });
    return states;
  };
  const memorizedWorkFlowStateCancelled = useMemo(() => newWorkFlowStatesCancelled(dataStatesCancelled), [dataStatesCancelled]);
  const memorizedWorkFlowStateCancelledDifference = memorizedWorkFlowStateCancelled.filter((item:any) => !memorizedWorkSpaceWorkFlowStates.includes(item.id)) ;


  const newWorkFlowStatesDeferred = (data: any) => {
    if (!data?.workSpaceWorkFlows?.[0]?.parentOfDeferredStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows?.[0]?.parentOfDeferredStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges.map((state: any) => {
      states.push({ id: state?.node?.referenceId, name: state?.node?.name })
    });
    return states;
  };
  const memorizedWorkFlowStateDeferred = useMemo(() => newWorkFlowStatesDeferred(dataStatesDeferred), [dataStatesDeferred]);
    const memorizedWorkFlowStateDeferredDifference = memorizedWorkFlowStateDeferred.filter((item:any) => !memorizedWorkSpaceWorkFlowStates.includes(item.id)) ;

  const { data:dataRootState, loading:loadingRootState, error:errorRootState } = useWorkSpaceWorkFlowMainStatesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        id: +mainStateId
      }
    },
  });
  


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
             options= {dataRootState?.workSpaceWorkFlowMainStates?.[0]?.labels?.includes('WorkingStates') ? memorizedWorkFlowStateWorkingDifference:
              dataRootState?.workSpaceWorkFlowMainStates?.[0]?.labels?.includes('DoneStates') ? memorizedWorkFlowStateDoneDifference :
                dataRootState?.workSpaceWorkFlowMainStates?.[0]?.labels?.includes('CancelledStates') ? memorizedWorkFlowStateCancelledDifference :
                  dataRootState?.workSpaceWorkFlowMainStates?.[0]?.labels?.includes('DeferredStates') ? memorizedWorkFlowStateDeferredDifference: [] }  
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

export default CustomMainWorkflowStates;
