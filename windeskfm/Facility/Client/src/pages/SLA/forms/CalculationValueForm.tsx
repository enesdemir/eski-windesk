import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/app/hook";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { SLAType } from "@/Enums/Workorder/workorder.enum";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CalculationPenaltyTable from "../components/CalculationPenaltyTable";
import CustomSLAFormulas from "@/components/CustomSLAFormulas/CustomSLAFormulas";

interface Params {
  register?: any;
  errors?: any;
  control?: any;
  setValue?: any;
  selectedUpdateSLA: any;
  allSlaValues?: any;
}
const CalculationValueForm = ({ register, control, errors, setValue, selectedUpdateSLA, allSlaValues }: Params) => {
  const [data, setData] = useState<any>(selectedUpdateSLA);
  const [codeRequestType, setCodeRequestType] = useState("");
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "slaTypeConnection") {
          setValue("slaType", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "serviceConnection") {
          setValue("service", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "importanceLevelConnection") {
          setValue("importanceLevel", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "hysClassConnection") {
          setValue("hysClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "hdsClassConnection") {
          setValue("hdsClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "heClassConnection") {
          setValue("heClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "areaClassConnection") {
          setValue("areaClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "keClassConnection") {
          setValue("keClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "kysClassConnection") {
          setValue("kysClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "kdsClassConnection") {
          setValue("kdsClass", data[key]?.edges?.[0]?.node?.code);
        } else if (key === "penaltyEquationConnection") {
          const penaltyRate = data[key]?.edges?.find((edge: any) => edge.node.formulaType === "PenaltyRate");
          const errorScore = data[key]?.edges?.find((edge: any) => edge.node.formulaType === "ErrorScore");
          if (penaltyRate) {
            setValue("formulaPenaltyRate", penaltyRate.node.id);
          }
          if (errorScore) {
            setValue("formulaErrorScore", errorScore.node.id);
          }
        }
      });
  }, [data]);

  return (
    <>
      <form>
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-4">
            <CustomWorkOrderClassification
              fieldLabel="SLA Type"
              name="slaType"
              placeholder={t("Select")}
              control={control}
              errors={errors}
              classificationLabel="SLAType"
              className="text-sm font-medium line-height-1"
              required="required"
            />
          </div>
          <div className="field col-12 md:col-4" id="ClientComponentFormNameBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
            >
              {t("Category Protocol Code")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("categoryProtocolCode")}
              style={{ width: "100%" }}
              defaultValue={data?.categoryProtocolCode || ""}
              className="required"
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.categoryProtocolCode?.message}
            </p>
          </div>
          <div className="field col-12 md:col-4" id="ClientComponentFormNameBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
            >
              {t("Performance Parameter")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("performanceParameter")}
              style={{ width: "100%" }}
              defaultValue={data?.performanceParameter || ""}
              className="required"
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.performanceParameter?.message}
            </p>
          </div>
          <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
            >
              {t("Performance Parameter Title")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("performanceParameterTitle")}
              style={{ width: "100%" }}
              defaultValue={data?.performanceParameterTitle || ""}
              className="required"
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.performanceParameterTitle?.message}
            </p>
          </div>
          <div className="field col-12">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Performance Parameter Description")}
            </h5>
            <InputTextarea
              autoComplete="off"
              {...register("performanceParameterDescription")}
              style={{ width: "100%", resize: "none" }}
              rows={6}
              defaultValue={data?.performanceParameterDescription || ""}
              className="required"
            />
            <p style={{ color: "red" }}>{errors.performanceParameterDescription?.message}</p>
          </div>

          {/* <div className="field col-12 md:col-12">
            <CustomWorkOrderTreeClassification
              fieldLabel="Service"
              name="requestType"
              placeholder={t("Select Request Type")}
              control={control}
              errors={errors}
              data={data?.requestType}
              classificationLabel="IssueRequestType"
              className="text-sm font-medium line-height-1"
              setCode={setCodeRequestType}
              onlyLeafSelect={true}
              // sourceModule={sourceModule}
            />
          </div> */}

          {allSlaValues?.slaType === SLAType.ServiceDeficiency && (
            <>
              <div className="field col-12 md:col-12">
                <CustomWorkOrderClassification
                  fieldLabel="Service"
                  name="service"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="IssueRequestType"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="Importance Level"
                  name="importanceLevel"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAImportanceLevel"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="HE Class"
                  name="heClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAHEClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="HYS Class"
                  name="hysClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAHYSClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="HDS Class"
                  name="hdsClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAHDSClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>
            </>
          )}

          {allSlaValues?.slaType === SLAType.UsageDeficiency && (
            <>
              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="Area Class"
                  name="areaClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="AreaClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="KE Class"
                  name="keClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAKEClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="KYS Class"
                  name="kysClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAKYSClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="KDS Class"
                  name="kdsClass"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="SLAKDSClass"
                  className="text-sm font-medium line-height-1"
                  required="required"
                />
              </div>
            </>
          )}
          <div className="field col-12 md:col-6">
            <CustomSLAFormulas
              fieldLabel="Formulas - Penalty Rate"
              name="formulaPenaltyRate"
              placeholder={t("Select")}
              control={control}
              errors={errors}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
              // required="required"
              formulaType="PenaltyRate"
            />
          </div>

          <div className="field col-12 md:col-6">
            <CustomSLAFormulas
              fieldLabel="Formulas - Error Score"
              name="formulaErrorScore"
              placeholder={t("Select")}
              control={control}
              errors={errors}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
              // required="required"
              formulaType="ErrorScore"
            />
          </div>
        </div>
      </form>
      <CalculationPenaltyTable allSlaValues={allSlaValues} />
    </>
  );
};

export default CalculationValueForm;
