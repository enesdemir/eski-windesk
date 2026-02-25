import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import useToast from "../../../hooks/useToast";
import JointSpaceServices from "../../../services/jointSpaces";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";
import { TreeSelect } from "primereact/treeselect";
import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";

interface Params {
  showAddReturnMaterialForm: boolean;
  setShowAddReturnMaterialForm: any;
  selectedMaterial: any;
  setReturnMaterials: any;
  returnMaterials: any;
}

const AddReturnMaterialDialog = ({
  showAddReturnMaterialForm,
  setShowAddReturnMaterialForm,
  selectedMaterial,
  setReturnMaterials,
  returnMaterials,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [loading, setLoading] = useState<boolean>(false);
  const [spaces, setSpaces] = useState<any>([]);
  const [costCenterName, setCostCenterName] = useState("");
  const [spaceName, setSpaceName] = useState<any>("");
  const [expandedKeys, setExpandedKeys] = useState({});

  const schema = yup.object({
    returnCount: yup.number().required(t("This area is required")),
    location: yup.string().required(t("This area is required")),
    costCenter: yup.string().required(t("This area is required")),
  });

  const {
    register,
    handleSubmit,
    reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });
  
  const onSubmit = (data: any) => {
    if (data.returnCount > selectedMaterial.count) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Return count can not be greater than Warehouse count"),
      });
      return;
    }

    const totalReturnCountByMaterial = returnMaterials.reduce(
      (acc: any, item: any) => {
        if (item.materialId === selectedMaterial.id.toString()) {
          return acc + item.returnCount;
        }
        return acc;
      },
      0,
    );

    if(totalReturnCountByMaterial + data.returnCount > selectedMaterial.count) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Return count can not be greater than Warehouse count"),
      });
      return;
    }

    const findedMaterial = returnMaterials.find((item: any) => (item.materialId === selectedMaterial.id.toString() && item.costCenter === data.costCenter && item.location === data.location));

    if (findedMaterial) {
      const count = data.returnCount + findedMaterial.returnCount;

      setReturnMaterials((prev: any) =>
        prev.map((item: any) => {
          if (item.materialId === selectedMaterial.id.toString() && item.costCenter === data.costCenter && item.location === data.location) {
            return {
              ...item,
              returnCount: count,
            };
          }
          return item;
        }),
      );

      setShowAddReturnMaterialForm(false)

      return;
    }

    const returnMaterial = {
      ...selectedMaterial,
      ...data,
      costCenterName,
      spaceName,
      materialId:selectedMaterial.id.toString()
    };

    setReturnMaterials((prev: any) => [...prev, returnMaterial]);

    setShowAddReturnMaterialForm(false);
  };

  const renderFooterNewRequest = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowAddReturnMaterialForm(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          loading={loading}
          icon="pi pi-check"
          onClick={() => handleSubmit(onSubmit)()}
          autoFocus
        />
      </div>
    );
  };

  useEffect(() => {
    getSpaces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fixNodesSpaces = (nodes: any[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      i["selectable"] = i["nodeType"] === "Space";
      fixNodesSpaces(i.children);
      i.label = i.name;
    }
  };
  const getSpaces = () => {
    FacilityStructureLazyService.findAll().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      console.log(temp);

      fixNodesSpaces(temp);

      setSpaces(temp);
    });
  };

  const loadOnExpand = async (event: any) => {
    let nodeParametersJs = {
      key: event.node.key,
      leafType: "Space",
      rootLabels: [event.node.nodeType],
    };
    await JointSpaceServices.findByKeyAndLeaf(nodeParametersJs)
      .then((res) => {
        if (res.data.children) {
          let temp = JSON.parse(JSON.stringify([res.data] || []));
          console.log(temp);

          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            label: child.name,
            selectable: child.nodeType === "Space" || child.nodeType === "JointSpace",
          }));
          fixNodesSpaces(temp);
        }
        setSpaces((prev: any) => [...prev]);
        //setLoading(false);
      })
      .catch((err: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  return (
    <form>
      <Dialog
        header={t("Return Form")}
        visible={showAddReturnMaterialForm}
        style={{ width: "50%" }}
        footer={renderFooterNewRequest}
        onHide={() => {
          setShowAddReturnMaterialForm(false);
          reset({
            orderType: "",
            description: "",
          });
        }}
        blockScroll
      >
        <div className="field" style={{ width: "100%" }}>
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Return Count")}
          </h5>
          <InputText type="number" autoComplete="off" {...register("returnCount")} style={{ width: "100%" }} defaultValue={1} />
          <p style={{ color: "red" }}>{errors.returnCount?.message}</p>
        </div>

        <div className="field">
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Location")}
          </h5>
          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <TreeSelect
                value={field.value}
                options={spaces}
                onNodeExpand={loadOnExpand}
                expandedKeys={expandedKeys}
                onToggle={(e) => {
                  setExpandedKeys(e.value);
                }}
                onNodeSelect={(e: any) => {
                  setSpaceName(e.node.name);
                }}
                onChange={(e) => {
                  field.onChange(e.value);
                }}
                filter
                placeholder={t("Select Location")}
                style={{ width: "100%" }}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.location?.message}</p>
        </div>
        <div className="field">
          <Controller
            name="costCenter"
            control={control}
            render={({ field }) => (
              <CustomAssetTreeClassification
                fieldLabel={t("Cost Center")}
                name="costCenter"
                placeholder="Select Cost Center"
                setClassificationName={(name: any) => {
                  setCostCenterName(name);
                }}
                setCode={() => {}}
                control={control}
                errors={errors}
                data={field.value}
                classificationLabel="CostCenter"
              />
            )}
          />
        </div>
      </Dialog>
    </form>
  );
};

export default AddReturnMaterialDialog;
