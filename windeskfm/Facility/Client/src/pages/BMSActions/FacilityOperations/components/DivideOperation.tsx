import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { OperationContentProps } from "../../components/types";
import { useDivideOperationsLazyQuery } from "@/graphql/queries/facility/facilityOperations.queries.general.hooks";
import ComponentsService from "@/services/components";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import FacilityStructureService from "@/services/facilitystructure";
import { Message } from "primereact/message";
import FacilityOperationService from "@/services/facilityoperations";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import useToast from "@/hooks/useToast";
interface Component {
  id: string;
  name: string;
  key: string;
  tagNumber: string;
  isDesigoComponent: boolean;
}

interface ChangedComponent {
  id: string;
  name: string;
  key: string;
  tagNumber: string;
  newSpaceCode: string;
}

interface DivideOperationData {
  __typename?: "DivideOperation";
  divided_space_code: string;
  key: string;
  new_space_codes: string[];
  operation_type: string;
  isComponentsChanged: boolean;
  isDone: boolean;
  changedComponentsConnection: {
    edges: {
      node: ChangedComponent;
      newSpaceCode: string;
    }[];
  };
}

const DivideOperation: React.FC<OperationContentProps> = ({ operationData, refetchTable }) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [getDivideOperation] = useDivideOperationsLazyQuery();
  const [getComponentsByKeys] = useGetComponentsByKeysLazyQuery();
  const [divideOperationData, setDivideOperationData] = useState<DivideOperationData | null>(null);
  const [componentsOfDividedSpaceCode, setComponentsOfDividedSpaceCode] = useState<Component[]>([]);
  const [componentAssignments, setComponentAssignments] = useState<{ [key: string]: string }>({});
  const [componentLoadError, setComponentLoadError] = useState<string | null>(null);
  const [isLoadingComponents, setIsLoadingComponents] = useState(false);
  const [space1, setSpace1] = useState<any>(null);
  const [space2, setSpace2] = useState<any>(null);
  const [changedComponents, setChangedComponents] = useState<ChangedComponent[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    debugger;
    setComponentLoadError(null);
    setIsLoadingComponents(true);
    try {
      const res = await getDivideOperation({
        variables: {
          where: {
            key: operationData.key,
            isDeleted: false,
          },
          changedComponentsConnectionWhere2: {
            edge: {
              isDeleted: false,
            },
            node: {
              isDeleted: false,
            },
          },
        },
      });
      if (!res.data?.divideOperations[0]) {
        throw new Error("Divide operation not found");
      }
      const _divideOperationData = res?.data?.divideOperations?.[0] as unknown as DivideOperationData;
      setDivideOperationData(_divideOperationData);

      if (_divideOperationData?.isComponentsChanged) {
        const componentsByKeys = await getComponentsByKeys({
          variables: {
            where: {
              key_IN: _divideOperationData.changedComponentsConnection.edges.map((edge) => edge.node.key),
            },
          },
        });
        // If components are already changed, set the changed components
        setChangedComponents(
          _divideOperationData.changedComponentsConnection.edges.map((edge) => {
            const _component = componentsByKeys?.data?.components.find(
              (componentItem: any) => componentItem.key === edge.node.key,
            );
            const _componentName = _component?.name || "";
            return { ...edge.node, newSpaceCode: edge.newSpaceCode, name: _componentName };
          }),
        );
      } else {
        // If components are not changed yet, load the components for assignment
        const facilityStructureResponse = await FacilityStructureService.getSpaceByCode(
          _divideOperationData?.divided_space_code || "",
        );
        const facilityStructure = facilityStructureResponse.data;

        const componentsOfDividedSpaceCode = await ComponentsService.findAdvanceSearch({}, [
          {
            relationName: "LOCATED_IN",
            labels: ["Virtual", "FacilityStructure"],
            filters: { isDeleted: false, id: facilityStructure?.id },
          },
        ]);

        setComponentsOfDividedSpaceCode(componentsOfDividedSpaceCode.data?.children || []);
      }

      const space1Data = await FacilityStructureService.getSpaceByCode(_divideOperationData?.new_space_codes[0] || "");
      const space2Data = await FacilityStructureService.getSpaceByCode(_divideOperationData?.new_space_codes[1] || "");

      setSpace1(space1Data.data);
      setSpace2(space2Data.data);
    } catch (error: any) {
      console.error(error);
      setComponentLoadError(t("Error loading components. Please try again."));
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
    } finally {
      setIsLoadingComponents(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [operationData]);

  const handleSpaceAssignment = (componentId: string, newSpaceCode: string) => {
    setComponentAssignments((prev) => ({
      ...prev,
      [componentId]: newSpaceCode,
    }));
  };

  const handleSaveAssignments = async () => {
    try {
      debugger;
      setLoading(true);
      const keys = Object.keys(componentAssignments);

      if (!divideOperationData || !space1 || !space2) {
        throw new Error(t("Required operation data is missing"));
      }

      if (!divideOperationData?.isComponentsChanged && componentsOfDividedSpaceCode.length > 0) {
        const bulkUpdateDto = {
          items: keys.map((id: string) => {
            const spaceCode = componentAssignments[id];
            return {
              id: id,
              structure: {
                id: space1.code === spaceCode ? space1.id : space2.id,
                code: space1.code === spaceCode ? space1.code : space2.code,
                label: space1.code === spaceCode ? space1.labels : space2.labels,
              },
            };
          }),
        };

        // change locations of components
        await ComponentsService.bulkUpdateComponentStructure(bulkUpdateDto);
      }

      const space1ComponentsIds = Object.keys(componentAssignments).filter(
        (id) => componentAssignments[id] === divideOperationData.new_space_codes[0],
      );
      const space2ComponentsIds = Object.keys(componentAssignments).filter(
        (id) => componentAssignments[id] === divideOperationData.new_space_codes[1],
      );
      const space1Components = space1ComponentsIds.map((id) =>
        componentsOfDividedSpaceCode.find((component) => component.id == id),
      );
      const space2Components = space2ComponentsIds.map((id) =>
        componentsOfDividedSpaceCode.find((component) => component.id == id),
      );

      const finishOperationDto = {
        key: operationData.key,
        space1: {
          code: divideOperationData.new_space_codes[0],
          spaceName: space1.name,
          components: space1Components.map((component) => ({
            tagNumber: component?.tagNumber,
            key: component?.key,
            isDesigoComponent: component?.isDesigoComponent,
          })),
        },
        space2: {
          code: divideOperationData.new_space_codes[1],
          spaceName: space2.name,
          components: space2Components.map((component) => ({
            tagNumber: component?.tagNumber,
            key: component?.key,
            isDesigoComponent: component?.isDesigoComponent,
          })),
        },
      };

      await FacilityOperationService.finish(finishOperationDto);

      toast?.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Operation completed successfully"),
        life: 3000,
      });

      if (refetchTable) {
        await refetchTable();
      }
    } catch (error: any) {
      fetchData();
      console.error(error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const spaceOptions =
    divideOperationData?.new_space_codes.map((code: string) => ({
      label: `${code}`,
      value: code,
    })) || [];

  const spaceSelectionTemplate = (rowData: Component) => (
    <Dropdown
      value={componentAssignments[rowData.id]}
      options={spaceOptions}
      onChange={(e) => handleSpaceAssignment(rowData.id, e.value)}
      placeholder="Select Space"
      className="w-full"
    />
  );

  const areAllComponentsAssigned = () => {
    // If there's an error, don't allow saving
    if (componentLoadError) {
      return false;
    }

    // If components are still loading, don't allow saving
    if (isLoadingComponents) {
      return false;
    }

    // If there are no components, allow saving
    if (componentsOfDividedSpaceCode.length === 0) {
      return true;
    }

    // If there are components, check if all are assigned
    return componentsOfDividedSpaceCode.every((component) => componentAssignments[component.id] !== undefined);
  };

  const renderComponentDistribution = () => {
    if (componentLoadError) {
      return <Message severity="error" text={componentLoadError} className="mb-2" />;
    }

    if (isLoadingComponents) {
      return <div className="text-center p-4">{t("Loading components...")}</div>;
    }

    if (divideOperationData?.isComponentsChanged) {
      return (
        <DataTable value={changedComponents} className="mt-2" emptyMessage={t("No components found")}>
          <Column field="name" header={t("Component Name")} />
          <Column field="newSpaceCode" header={t("Assigned Space")} />
        </DataTable>
      );
    }

    return (
      <>
        <DataTable value={componentsOfDividedSpaceCode} className="mt-2" emptyMessage={t("No components found")}>
          <Column field="name" header={t("Component Name")} />
          <Column header={t("Assign to Space")} body={spaceSelectionTemplate} />
        </DataTable>

        <div className="flex justify-content-end mt-3">
          <Button
            label={t("Save Assignments")}
            onClick={handleSaveAssignments}
            disabled={!areAllComponentsAssigned()}
            loading={loading}
          />
        </div>
      </>
    );
  };

  return (
    <div className="p-fluid grid">
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Operation Name")}:</label>
        <p>{operationData?.name}</p>
      </div>
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Operation Type")}:</label>
        <p>{operationData?.operation_type}</p>
      </div>
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Status")}:</label>
        <p>{operationData?.isDone ? t("Done") : t("Not Done")}</p>
      </div>

      <div className="col-12">
        <label className="font-bold mb-2">{t("Component Distribution")}:</label>
        {renderComponentDistribution()}
        {!operationData?.isDone && divideOperationData?.isComponentsChanged && (
          <div className="flex justify-content-end mt-3">
            <Button
              label={t("Retry Operation")}
              onClick={handleSaveAssignments}
              className="p-button-secondary"
              loading={loading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DivideOperation;
