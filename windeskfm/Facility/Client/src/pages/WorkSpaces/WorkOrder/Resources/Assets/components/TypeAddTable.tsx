import React, { useEffect } from "react";
import { TypeTable } from "../../../../../Types/components"

interface Params {
    setTypesData: React.Dispatch<React.SetStateAction<any>>;
    handleAddTypes: (data: any) => void;
    loading: boolean;
    isRowSelectable: (data: any) => boolean;
    rowClassName: (data: any) => string;
    resourcesOwner?: string;
    resourceOwnerId: string;
    selectedWorkspaceId?: string;
    selectedResourceTypes: any;
    setSelectedResourceTypes: React.Dispatch<React.SetStateAction<any>>;
}

export const TypeAddTable = (
    {
        setTypesData,
        handleAddTypes,
        loading,
        isRowSelectable,
        rowClassName,
        resourcesOwner,
        resourceOwnerId,
        selectedWorkspaceId,
        selectedResourceTypes,
        setSelectedResourceTypes,
    }: Params
) => {

    useEffect(() => {
        setTypesData([]);
    }, []);

    return (


        <div style={{ marginTop: "1rem" }}>
            <TypeTable
                setSelectedTypes={setTypesData}
                isToolbarActive={false}
                isActionBodyTemplatePassive={true}
                isAdvanceSearchActive={false}
                handleAddSelectedItems={(data: any) => handleAddTypes(data)}
                isAddSelectedItemsActive
                isAddSelectedItemsLoading={loading}
                isRowSelectable={isRowSelectable}
                rowClassName={rowClassName}
                resourcesOwner={resourcesOwner}
                resourceOwnerId={resourceOwnerId}
                selectedWorkspaceId={selectedWorkspaceId}
                selectedResourceTypes={selectedResourceTypes}
                setSelectedResourceTypes={setSelectedResourceTypes}
                locatedIn={"WorkSpaceResourceSelection"}
            />
        </div>
    )
}