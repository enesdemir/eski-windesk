import React, { useState, useEffect } from "react";
import { useForm, Controller, useFieldArray, FieldErrors } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Calendar } from "primereact/calendar";
import { Checkbox } from "primereact/checkbox";
import { InputNumber } from "primereact/inputnumber";
import { FileUpload } from "primereact/fileupload";
import { Panel } from "primereact/panel";
import { Divider } from "primereact/divider";
import { TabView, TabPanel } from "primereact/tabview";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { useRef } from "react";
import { JobApplicationFormData, JobApplicationRawData, JobApplicationTableData } from "../types";
import { ApplicationStatus, ComputerSkillLevel } from "@/graphql/types/employee.generalTypes.d";
import SingleDocumentUploader from "./SingleDocumentUploader";
import DocumentsSection from "./form-sections/DocumentsSection";
import { useApplicationDocuments } from "./hooks/useApplicationDocuments";
import { useAppSelector } from "@/app/hook";
import { useCreateApplicantMutation } from "@/graphql/mutations/employee/jobApplication.mutation.general.hooks";
import { UPDATE_JOB_APPLICATION } from "@/graphql/mutations/employee/jobApplication.mutation.general";
import { useMutation } from "@apollo/client";
import { DocumentType } from "@/graphql/types/employee.generalTypes.d";
import { useCreateApplicationWithStageFlowMutation } from "@/graphql/mutations/employee/jobApplicationFlow.mutation.hooks";
import { useGetStageFlowDefaultQuery } from "@/graphql/queries/employee/jobApplicationFlow.queries.hooks";
import { WorkspaceDropdown } from "../../../SitesManagement/components/WorkspaceDropdown";
import FormField from "./FormField";
import PositionSection from "./form-sections/PositionSection";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface JobApplicationFormProps {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: JobApplicationFormData) => void;
  isEditMode?: boolean;
  editingData?: JobApplicationTableData | null;
}

export const JobApplicationForm = ({
  visible,
  onHide,
  onSubmit,
  isEditMode = false,
  editingData,
}: JobApplicationFormProps) => {
  const { t } = useTranslation(["common"]);

  const toast = useRef<Toast>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [documentsRefreshKey, setDocumentsRefreshKey] = useState(0);
  const [nat, setNat] = useState<string | null>(null);

  // GraphQL mutations
  const [createApplicantMutation, { loading: createLoading }] = useCreateApplicantMutation();
  const [updateApplicationMutation, { loading: updateLoading }] = useMutation(UPDATE_JOB_APPLICATION);
  const [createApplicationWithStageFlow] = useCreateApplicationWithStageFlowMutation();
  const { data: stageFlowDefaultData } = useGetStageFlowDefaultQuery();
  // Auth token (used for REST uploads)
  const auth = useAppSelector((state) => state.auth);
  const authToken = auth.auth.token;

  const alHakeemFlag = useFeatureFlag("hr_form_alhakeem");
  const language = useAppSelector((state) => state.language.language);
  const nationalityOptions = [
    { label: t("Turkish"), value: "TR" },
    { label: t("Iraqi"), value: "IQ" },
    { label: t("Sudanese"), value: "SD" },
    { label: t("Palastine"), value: "PL" },
    { label: t("Russian"), value: "RS" },
    { label: t("Egyptian"), value: "EG" },

  ];

  const PositionTypeOptions = [
    { label: t("Site Manager"), value: "SITE_MANAGER" },
    { label: t("Accountant"), value: "ACCOUNTANT" },
    { label: t("Public Relations"), value: "PUBLIC_RELATIONS" },
    { label: t("Technician"), value: "TECHNICIAN" },
    { label: t("Block Supervisor"), value: "BLOCK_SUPERVISOR" },
    { label: t("Other"), value: "OTHER" },
  ];

  const EducationLevelOptions = [
    { label: t("Primary School"), value: "PRIMARY_SCHOOL" },
    { label: t("Middle School"), value: "MIDDLE_SCHOOL" },
    { label: t("High School"), value: "HIGH_SCHOOL" },
    { label: t("University"), value: "UNIVERSITY" },
    { label: t("Master's Degree"), value: "MASTERS" },
    { label: t("Doctorate"), value: "PHD" },
  ];

  const ComputerSkillLevelOptions = [
    { label: t("Beginner"), value: "BEGINNER" },
    { label: t("Intermediate"), value: "INTERMEDIATE" },
    { label: t("Advanced"), value: "ADVANCED" },
    { label: t("Expert"), value: "EXPERT" },
  ];

  const MilitaryStatusOptions = [
    { label: t("Completed"), value: "COMPLETED" },
    { label: t("Exempt"), value: "EXEMPT" },
    { label: t("Deferred"), value: "DEFERRED" },
    { label: t("Not Applicable"), value: "NOT_APPLICABLE" },
  ];

  const RetirementStatusOptions = [
    { label: t("None"), value: "NONE" },
    { label: t("Retired"), value: "RETIRED" },
    { label: t("Partial Retirement"), value: "PARTIAL_RETIREMENT" },
  ];

  const GenderOptions = [
    { label: t("Male"), value: "MALE" },
    { label: t("Female"), value: "FEMALE" },
  ];

  const MaritalStatusOptions = [
    { label: t("Single"), value: "SINGLE" },
    { label: t("Married"), value: "MARRIED" },
    { label: t("Divorced"), value: "DIVORCED" },
    { label: t("Widowed"), value: "WIDOWED" },
  ];

  const alHakeemPositionTypeOptions = [
    { label: t("Doctor"), value: "DOCTOR" },
    { label: t("Nurse"), value: "NURSE" },
    { label: t("Midwife"), value: "MIDWIFE" },
    { label: t("Pharmacist"), value: "PHARMACIST" },
    { label: t("Anesthesia Technician"), value: "ANESTHESIA_TECHNICIAN" },
    { label: t("Radiology Technician"), value: "RADIOLOGY_TECHNICIAN" },
    { label: t("Waiter"), value: "WAITER" },
    { label: t("Data Entry Specialist"), value: "DATA_ENTRY_SPECIALIST" },
    { label: t("Cleaning Staff"), value: "CLEANING_STAFF" },
    { label: t("Laundry Staff"), value: "LAUNDRY_STAFF" },
    { label: t("Transporter Personnel Staff"), value: "TRANSPORTER_PERSONNEL_STAFF" },
    { label: t("Security Personnel"), value: "SECURITY_PERSONNEL" },
    { label: t("Pharmacy Assistant"), value: "PHARMACY_ASSISTANT" },
    { label: t("Echocardiography Physician"), value: "ECHOCARDIOGRAPHY_PHYSICIAN" },
    { label: t("Anesthesiologist"), value: "ANESTHESIOLOGIST" },
    { label: t("Permanent Doctor"), value: "PERMANENT_DOCTOR" },
    { label: t("Interpreter"), value: "INTERPRETER" },
    { label: t("Manager"), value: "MANAGER" },
    { label: t("Team Leader"), value: "TEAM_LEADER" },
    { label: t("Service Manager"), value: "SERVICE_MANAGER" },
    { label: t("Assistant"), value: "ASSISTANT" },
    { label: t("General Manager"), value: "GENERAL_MANAGER" },
    { label: t("Assistant General Manager"), value: "ASSISTANT_GENERAL_MANAGER" },
    { label: t("Laboratory Technician"), value: "LABORATORY_TECHNICIAN" },
    { label: t("Technician"), value: "TECHNICIAN" },
  ];
  // const extendedPositionTypeOptions = alHakeemFlag
  //   ? [
  //       ...PositionTypeOptions,
  //       { label: t("Doctor"), value: "DOCTOR" },
  //       { label: t("Nurse"), value: "NURSE" },
  //       { label: t("Midwife"), value: "MIDWIFE" },
  //       { label: t("Pharmacist"), value: "PHARMACIST" },
  //       { label: t("Anesthesia Technician"), value: "ANESTHESIA_TECHNICIAN" },
  //       { label: t("Radiology Technician"), value: "RADIOLOGY_TECHNICIAN" },
  //       { label: t("Waiter"), value: "WAITER" },
  //       { label: t("Data Entry Specialist"), value: "DATA_ENTRY_SPECIALIST" },
  //       { label: t("Cleaning Staff"), value: "CLEANING_STAFF" },
  //       { label: t("Laundry Staff"), value: "LAUNDRY_STAFF" },
  //       { label: t("Transporter Personnel Staff"), value: "TRANSPORTER_PERSONNEL_STAFF" },
  //       { label: t("Security Personnel"), value: "SECURITY_PERSONNEL" },
  //       { label: t("Pharmacy Assistant"), value: "PHARMACY_ASSISTANT" },
  //       { label: t("Echocardiography Physician"), value: "ECHOCARDIOGRAPHY_PHYSICIAN" },
  //       { label: t("Anesthesiologist"), value: "ANESTHESIOLOGIST" },
  //       { label: t("Permanent Doctor"), value: "PERMANENT_DOCTOR" },
  //       { label: t("Interpreter"), value: "INTERPRETER" },
  //     ]
  //   : PositionTypeOptions;

  // Documents hook (queue, delete, upload)
  const {
    queuedDocs,
    savedPresence,
    pendingDeletes,
    handleQueue,
    handleSavedState,
    deleteReplacedDocuments,
    uploadQueuedDocuments,
    resetDocumentState,
  } = useApplicationDocuments();

  const additionalExperienceSchema = yup.object({
    workplaceName: yup.string().required(t("Company name is required")),
    jobTitle: yup.string().required(t("Field of work is required")),
    startDate: yup.string().required(t("Start date is required")),
    endDate: yup.string().optional(),
    leavingReason: yup.string().optional(),
  });

  const createMainExperienceSchema = (isCurrentlyWorking: boolean) =>
    yup.object({
      lastWorkplaceName: yup.string().required(t("Company name is required")),
      jobTitle: yup.string().required(t("Field of work is required")),
      startDate: yup.string().required(t("Start date is required")),
      endDate: isCurrentlyWorking
        ? yup.string().nullable().optional()
        : yup.string().required(t("End date is required when not currently working")),
      leavingReason: isCurrentlyWorking
        ? yup.string().nullable().optional()
        : yup.string().required(t("Reason for leaving is required")),
    });

  const workExperienceSchema = yup.lazy((value: any) => {
    if (value?.hasWorkedBefore === "evet") {
      return yup.object({
        hasWorkedBefore: yup.string().required(t("This field is required")),
        isCurrentlyWorking: yup.string().required(t("This field is required")),
        mainExperience: createMainExperienceSchema(value?.isCurrentlyWorking === "evet").required(),
        additionalExperiences: yup
          .array()
          .of(additionalExperienceSchema)
          .max(4, t("Maximum 4 additional work experiences allowed"))
          .optional(),
      });
    }

    return yup.object({
      hasWorkedBefore: yup.string().nullable().optional(),
      isCurrentlyWorking: yup.string().nullable().optional(),
      mainExperience: yup.mixed().optional().nullable(),
      additionalExperiences: yup
        .array()
        .of(additionalExperienceSchema)
        .max(4, t("Maximum 4 additional work experiences allowed"))
        .optional(),
    });
  });

  // Validation schema
  const schema = yup.object({
    // Personal Information
    firstName: yup.string().required(t("This field is required")),
    lastName: yup.string().required(t("This field is required")),
    tcNumber: yup
      .string()
      .required(t("This field is required"))
      .when("nationality", (nat: string, schema: yup.StringSchema) => {
        if (!alHakeemFlag) {
          // Al Hakem kapalıyken klasik 11 hane TC
          return schema.matches(/^\d{11}$/, t("TC Number must be 11 digits"));
        }

        // Al Hakem açıkken ülkeye göre sabit hane kontrolü
        if (nat === "IQ") {
          return schema.matches(/^\d{12}$/, t("Identity number must be 12 digits for Iraq"));
        }
        if (nat === "SD") {
          return schema.matches(/^\d{10}$/, t("Identity number must be 10 digits for Sudan"));
        }
        // TR veya diğerleri için 11 hane
        return schema.matches(/^\d{11}$/, t("TC Number must be 11 digits"));
      }),
    birthPlace: yup.string().required(t("This field is required")),
    birthDate: yup.string().required(t("This field is required")),
    gender: yup.string().required(t("This field is required")),
    maritalStatus: yup.string().required(t("This field is required")),
    numberOfChildren: yup.number().required(t("This field is required")).min(0, t("Cannot be negative")),
    profession: yup.string().required(t("This field is required")),

    // Contact Information
    email: yup.string().email(t("Please enter a valid email address")),
    phone: yup
      .string()
      .required(t("This field is required"))
      .matches(alHakeemFlag ? /^[0-9]*$/ : /^90[0-9]{10}$/, t("Please enter a valid phone number")),
    residenceAddress: yup.string().required(t("This field is required")),

    // Additional Information
    militaryStatus: yup.string().required(t("This field is required")),
    militaryExemptionReason: yup.string().when("militaryStatus", (militaryStatus: string, schema: yup.StringSchema) => {
      return militaryStatus === "EXEMPT" || militaryStatus === "muaf"
        ? schema.required(t("Military exemption reason is required when military status is EXEMPT"))
        : schema.optional();
    }),
    educationLevel: yup.string(), // Made optional
    // These two values are filled indirectly via other fields / backend mapping, so keep them optional on client
    preferredWorkLocation: yup.string().nullable().optional(),
    targetPositionType: yup.string().required(t("This field is required")),

    // Position Information
    targetPosition: yup.string().nullable().optional(),
    otherPositionDescription: yup
      .string()
      .when("targetPosition", (targetPosition: string, schema: yup.StringSchema) => {
        return targetPosition === "OTHER" || targetPosition === "diger"
          ? schema.required(t("Other position description is required when target position is OTHER"))
          : schema.optional();
      }),
    targetWorkLocation: yup
      .mixed()
      .test(
        "required-object",
        t("This field is required"),
        (val) => !!val && (typeof val === "object" || typeof val === "string"),
      ),

    // References
    references: yup
      .array()
      .of(
        yup.object().shape({
          name: yup.string().required(t("Reference name is required")),
          profession: yup.string(),
          phone: yup.string(),
        }),
      )
      .min(1, t("At least one reference is required")),

    // Work Experience
    workExperience: workExperienceSchema,

    // Legal Declaration
    hasAcceptedDeclaration: yup.boolean().oneOf([true], t("You must accept the declaration to proceed")),
  });

  // Get default values based on edit mode
  const getDefaultValues = (): Partial<JobApplicationFormData> => {
    if (isEditMode && editingData) {
      return {
        firstName: editingData.applicant.firstName || "",
        lastName: editingData.applicant.lastName || "",
        nationality: editingData.applicant.nationality || "",
        tcNumber: editingData.applicant.tcNumber || "",
        email: editingData.applicant.email || "",
        phone: editingData.applicant.phone || "",
        birthDate: editingData.applicant.birthDate || "",
        birthPlace: editingData.applicant.birthPlace || "",
        gender: editingData.applicant.gender || "",
        maritalStatus: editingData.applicant.maritalStatus || "",
        numberOfChildren: editingData.applicant.numberOfChildren || 0,
        profession: editingData.applicant.profession || "",
        residenceAddress: editingData.applicant.residenceAddress || "",
        militaryStatus: editingData.applicant.militaryStatus || "",
        militaryExemptionReason: editingData.applicant.militaryExemptionReason || "",
        educationLevel: editingData.applicant.educationLevel || "",
        graduationYear: editingData.applicant.graduationYear || "",
        graduationPlace: editingData.applicant.graduationPlace || "",
        schoolNameAndDepartment: editingData.applicant.schoolNameAndDepartment || "",
        additionalEducations: (() => {
          const raw = editingData.applicant.additionalEducations;
          if (!raw) return [];
          if (typeof raw === "string") {
            try {
              return JSON.parse(raw);
            } catch (_) {
              return [];
            }
          }
          return raw;
        })(),
        retirementStatus: editingData.applicant.retirementStatus || "",
        hasPhysicalDisability: editingData.applicant.hasPhysicalDisability || false,
        hasCriminalRecord: editingData.applicant.hasCriminalRecord || false,
        currentlyWorking: editingData.applicant.currentlyWorking || false,
        workExperience: (() => {
          const raw = editingData.applicant.workExperience;
          if (!raw) return undefined;
          const parsed = (() => {
            if (typeof raw === "string") {
              try {
                return JSON.parse(raw);
              } catch (_) {
                return undefined;
              }
            }
            return raw;
          })();
          if (parsed && !parsed.isCurrentlyWorking) {
            parsed.isCurrentlyWorking = "hayir";
          }
          return parsed;
        })(),
        iskurRegistrationNumber: editingData.applicant.iskurRegistrationNumber || "",
        computerSkillLevel: editingData.applicant.computerSkillLevel || undefined,
        preferredWorkLocation: editingData.applicant.preferredWorkLocation || "",
        languages: (() => {
          const raw = editingData.applicant.languages;
          if (!raw) return [];
          if (Array.isArray(raw)) {
            return raw.map((item) => {
              if (typeof item === "string") {
                try {
                  return JSON.parse(item);
                } catch (_) {
                  return { language: item, level: "" };
                }
              }
              return item;
            });
          }
          return [];
        })(),
        skills: editingData.applicant.skills || [],
        certifications: editingData.applicant.certifications || [],
        references: (() => {
          const raw = editingData.applicant.references;
          if (!raw) return [{ name: "", profession: "", phone: "" }];
          if (Array.isArray(raw)) {
            return raw.map((item) => {
              if (typeof item === "string") {
                try {
                  return JSON.parse(item);
                } catch (_) {
                  return { name: item, profession: "", phone: "" };
                }
              }
              return item;
            });
          }
          return [{ name: "", profession: "", phone: "" }];
        })(),
        targetPosition: editingData.targetPosition || "",
        otherPositionDescription: editingData.otherPositionDescription || "",
        targetPositionType: editingData.targetPositionType || "",
        targetDepartment: editingData.targetDepartment || "",
        targetWorkLocation: (() => {
          const raw = editingData.targetWorkLocation;
          if (!raw) return undefined;
          if (typeof raw === "object") return raw as any;
          if (typeof raw === "string") {
            try {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === "object") return parsed;
            } catch (_) {
              // fallback to name-only object if it was plain text
              return { name: raw } as any;
            }
          }
          return undefined;
        })(),
        hasAcceptedDeclaration: editingData.applicant.hasAcceptedDeclaration || false,
        cvType: editingData.applicant.cvType || "",
      };
    }

    return {
      numberOfChildren: 0,
      profession: "",
      preferredWorkLocation: "",
      targetPosition: "",
      hasPhysicalDisability: false,
      hasCriminalRecord: false,
      currentlyWorking: false,
      hasAcceptedDeclaration: false,
      languages: [],
      skills: [],
      certifications: [],
      references: [{ name: "", profession: "", phone: "" }], // At least 1 reference required
      additionalEducations: [],
      workExperience: {
        hasWorkedBefore: "",
        isCurrentlyWorking: "hayir",
        mainExperience: {
          lastWorkplaceName: "",
          jobTitle: "",
          startDate: "",
          endDate: "",
          leavingReason: "",
        },
        additionalExperiences: [],
      },
    };
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
    trigger,
    getValues,
  } = useForm<JobApplicationFormData>({
    resolver: yupResolver(schema),
    defaultValues: getDefaultValues(),
  });

  const watchedWorkExperience = watch("workExperience");
  const hasWorkedBefore = watchedWorkExperience?.hasWorkedBefore;
  const isCurrentlyWorkingValue = watchedWorkExperience?.isCurrentlyWorking ?? "hayir";
  const genderValue = watch("gender");

  const {
    fields: languageFields,
    append: appendLanguage,
    remove: removeLanguage,
  } = useFieldArray({
    control,
    name: "languages",
  });

  const {
    fields: referenceFields,
    append: appendReference,
    remove: removeReference,
  } = useFieldArray({
    control,
    name: "references",
  });

  const {
    fields: additionalEducationFields,
    append: appendAdditionalEducation,
    remove: removeAdditionalEducation,
  } = useFieldArray({
    control,
    name: "additionalEducations",
  });

  const {
    fields: additionalExperienceFields,
    append: appendAdditionalExperience,
    remove: removeAdditionalExperience,
  } = useFieldArray({
    control,
    name: "workExperience.additionalExperiences",
  });

  // Reset form when dialog opens/closes or editing data changes
  useEffect(() => {
    if (visible) {
      reset(getDefaultValues());
      setActiveIndex(0);
      // Clear any stale document states when opening the dialog
      resetDocumentState();
    }
  }, [visible, isEditMode, editingData]);

  const handleFormSubmit = async (data: JobApplicationFormData) => {
    try {
      if (submitting) return;
      setSubmitting(true);
      console.log("Submitting job application:", data);

      // Block submission if required documents are missing BEFORE any mutation
      const requiredMissingEarly = ["CV", "PHOTO"].some((t) => !savedPresence[t] && !queuedDocs[t]);
      if (requiredMissingEarly) {
        toast.current?.show({
          severity: "warn",
          summary: t("Validation"),
          detail: t("Please upload required documents"),
        });
        setSubmitting(false);
        return;
      }

      const ensureEnum = (value?: string, fallback?: string): string | undefined =>
        value && value.length > 0 ? value : fallback;

      function toCompactSite(value: any): any {
        if (!value) return undefined;
        if (typeof value === "string") return value; // already serialized string
        if (typeof value === "object") {
          const { name, key, id } = value as any;
          if (name || key || id) return { name, key, id };
        }
        return undefined;
      }

      const mapLanguagesToStrings = (arr?: { language: string; level: string }[]) =>
        Array.isArray(arr) ? arr.map((l) => JSON.stringify({ language: l.language, level: l.level })) : undefined;

      const mapReferencesToStrings = (arr?: { name: string; profession?: string; phone?: string }[]) =>
        Array.isArray(arr)
          ? arr.map((r) => JSON.stringify({ name: r.name, profession: r.profession || "", phone: r.phone || "" }))
          : undefined;

      let createdApplicationUid: string | undefined;
      if (isEditMode && editingData?.uid) {
        // Update existing application and related applicant core fields
        await updateApplicationMutation({
          variables: {
            where: { uid: editingData.uid },
            update: {
              targetPosition: data.targetPosition,
              otherPositionDescription: data.otherPositionDescription || undefined,
              targetDepartment: data.targetDepartment ?? undefined,
              targetWorkLocation: (() => {
                const compact = toCompactSite((data as any)?.targetWorkLocation);
                return typeof compact === "object" ? JSON.stringify(compact) : (compact ?? undefined);
              })(),
              applicant: {
                update: {
                  node: {
                    firstName: data.firstName,
                    lastName: data.lastName,
                    nationality: data.nationality,
                    tcNumber: data.tcNumber,
                    email: data.email,
                    phone: data.phone,
                    birthDate: data.birthDate,
                    birthPlace: data.birthPlace,
                    gender: data.gender,
                    maritalStatus: data.maritalStatus,
                    numberOfChildren: data.numberOfChildren,
                    profession: data.profession,
                    residenceAddress: data.residenceAddress,
                    educationLevel: data.educationLevel || undefined,
                    graduationYear: data.graduationYear || undefined,
                    graduationPlace: data.graduationPlace || undefined,
                    schoolNameAndDepartment: data.schoolNameAndDepartment || undefined,
                    additionalEducations: data.additionalEducations
                      ? JSON.stringify(data.additionalEducations)
                      : undefined,
                    militaryStatus: ensureEnum(data.militaryStatus),
                    militaryExemptionReason: data.militaryExemptionReason || undefined,
                    retirementStatus: data.retirementStatus || undefined,
                    hasPhysicalDisability: data.hasPhysicalDisability ?? undefined,
                    hasCriminalRecord: data.hasCriminalRecord ?? undefined,
                    currentlyWorking: data.currentlyWorking ?? undefined,
                    workExperience: data.workExperience ? JSON.stringify(data.workExperience) : undefined,
                    iskurRegistrationNumber: data.iskurRegistrationNumber || undefined,
                    computerSkillLevel: data.computerSkillLevel || undefined,
                    preferredWorkLocation:
                      data.preferredWorkLocation ||
                      (data.targetWorkLocation && typeof data.targetWorkLocation === "object"
                        ? ((data.targetWorkLocation as any).name ?? "")
                        : ""),
                    languages: mapLanguagesToStrings(data.languages),
                    skills: Array.isArray(data.skills) ? data.skills : undefined,
                    certifications: Array.isArray(data.certifications) ? data.certifications : undefined,
                    references: mapReferencesToStrings(data.references),
                    hasAcceptedDeclaration: data.hasAcceptedDeclaration,
                    cvType: data.cvType || undefined,
                  },
                },
              },
            },
          },
        });
      } else {
        // Create applicant with required fields and nested application
        function formatLocalDateTime(date: Date): string {
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, "0");
          const d = String(date.getDate()).padStart(2, "0");
          const hh = String(date.getHours()).padStart(2, "0");
          const mm = String(date.getMinutes()).padStart(2, "0");
          const ss = String(date.getSeconds()).padStart(2, "0");
          return `${y}-${m}-${d}T${hh}:${mm}:${ss}`; // LocalDateTime without timezone
        }
        const nowLocal = formatLocalDateTime(new Date());
        const createResult = await createApplicantMutation({
          variables: {
            input: [
              {
                firstName: data.firstName,
                lastName: data.lastName,
                nationality: data.nationality,
                tcNumber: data.tcNumber,
                email: data.email,
                phone: data.phone,
                birthDate: data.birthDate,
                birthPlace: data.birthPlace,
                gender: data.gender,
                maritalStatus: data.maritalStatus,
                numberOfChildren: data.numberOfChildren,
                profession: data.profession,
                residenceAddress: data.residenceAddress, // required
                educationLevel: (data.educationLevel || null) as any,
                graduationYear: data.graduationYear || null,
                graduationPlace: data.graduationPlace || null,
                schoolNameAndDepartment: data.schoolNameAndDepartment || null,
                additionalEducations: data.additionalEducations ? JSON.stringify(data.additionalEducations) : null,
                militaryStatus: (data.militaryStatus || null) as any,
                militaryExemptionReason: data.militaryExemptionReason || null,
                retirementStatus: (data.retirementStatus || null) as any,
                hasPhysicalDisability: data.hasPhysicalDisability || false,
                hasCriminalRecord: data.hasCriminalRecord || false,
                currentlyWorking: data.currentlyWorking || false,
                workExperience: data.workExperience ? JSON.stringify(data.workExperience) : null,
                iskurRegistrationNumber: data.iskurRegistrationNumber || null,
                computerSkillLevel: (data.computerSkillLevel || undefined) as any,
                preferredWorkLocation:
                  data.preferredWorkLocation ||
                  (data.targetWorkLocation && typeof data.targetWorkLocation === "object"
                    ? ((data.targetWorkLocation as any).name ?? "")
                    : ""),
                languages: mapLanguagesToStrings(data.languages) ?? [],
                certifications: Array.isArray(data.certifications) ? data.certifications : [],
                references: mapReferencesToStrings(data.references) ?? [],
                skills: Array.isArray(data.skills) ? data.skills : [],
                hasAcceptedDeclaration: data.hasAcceptedDeclaration,
                cvType: data.cvType || null,
                isDeleted: false,
                // Required by schema: LocalDateTime (no timezone)
                createdAt: nowLocal,
                applications: {
                  create: [
                    {
                      node: {
                        status: ApplicationStatus.Draft,
                        applicationNumber: `${Date.now()}`,
                        createdAt: nowLocal,
                        targetPosition: data.targetPosition || data.targetPositionType || "",
                        otherPositionDescription: data.otherPositionDescription || null,
                        targetDepartment: data.targetDepartment ?? null,
                        targetWorkLocation: (() => {
                          const compact = toCompactSite((data as any)?.targetWorkLocation);
                          return typeof compact === "object" ? JSON.stringify(compact) : compact;
                        })(),
                      },
                    },
                  ],
                },
              },
            ],
          },
        });
        createdApplicationUid =
          createResult.data?.createApplicants?.applicants?.[0]?.applications?.[0]?.uid || undefined;

        // Link application with default stage flow
        try {
          const defaultStageFlowUid = stageFlowDefaultData?.getStageFlows?.[0]?.uid;
          if (createdApplicationUid && defaultStageFlowUid) {
            await createApplicationWithStageFlow({
              variables: {
                applicationId: createdApplicationUid,
                stageFlowId: defaultStageFlowUid,
              },
            });
          } else {
            console.warn("Default stage flow not found or application uid missing");
          }
        } catch (e) {
          console.error("Failed to link application with default stage flow", e);
        }
      }

      // Validate required documents (CV, PHOTO): either saved or queued
      const applicationUid = isEditMode ? editingData?.uid : createdApplicationUid; // ensure uid for uploads
      const requiredMissing = ["CV", "PHOTO"].some((t) => !savedPresence[t] && !queuedDocs[t]);
      if (requiredMissing) {
        toast.current?.show({
          severity: "warn",
          summary: t("Validation"),
          detail: t("Please upload required documents"),
        });
        return;
      }

      // Prepare common API base and target uid
      const API_BASE = (await import("@/config")).default.VITE_API_EMPLOYEE;
      const targetApplicationUid = applicationUid || createdApplicationUid;
      const appUid = (targetApplicationUid || "") as string;

      // Perform deletes first for replaced documents
      if ((pendingDeletes?.length || 0) > 0) {
        if (appUid) {
          try {
            await deleteReplacedDocuments(API_BASE, String(authToken || ""), appUid);
          } catch (e) {
            console.warn("Document delete failed before upload:", e);
          }
        }
      }

      // Perform uploads for queued docs
      if (appUid) {
        try {
          await uploadQueuedDocuments(API_BASE, String(authToken || ""), appUid);
        } catch (e) {
          console.warn("Document upload failed:", e);
          toast.current?.show({
            severity: "warn",
            summary: t("Warning"),
            detail: t("Some documents failed to upload"),
          });
        }
      }

      onSubmit(data);
      // trigger document query refetches in uploader components
      setDocumentsRefreshKey((k) => k + 1);

      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: isEditMode ? t("Job application updated successfully") : t("Job application created successfully"),
      });
    } catch (error) {
      console.error("Error submitting job application:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to submit job application"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  function flattenErrors(prefix: string, errObj: any, out: { name: string; message?: string }[]) {
    if (!errObj) return;
    if (errObj.message && prefix) {
      out.push({ name: prefix, message: errObj.message as string });
    }
    Object.keys(errObj).forEach((key) => {
      if (key === "type" || key === "ref" || key === "message") return;
      const value = errObj[key];
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === "object") {
        flattenErrors(nextPrefix, value, out);
      }
    });
  }

  // Show detailed log + toast when required fields are missing on submit
  const handleFormInvalid = (submitErrors: FieldErrors<JobApplicationFormData>) => {
    const flat: { name: string; message?: string }[] = [];
    flattenErrors("", submitErrors, flat);

    console.groupCollapsed("[JobApplicationForm] Submit validation failed");
    console.info("All error fields:", flat);
    console.info("Raw errors object:", submitErrors);
    console.groupEnd();

    toast.current?.show({
      severity: "warn",
      summary: t("Validation"),
      detail: t("Please fill required fields"),
    });
  };

  const renderFormField = (
    name: keyof JobApplicationFormData | string,
    label: string,
    component: React.ReactNode,
    required = false,
  ) => {
    const errorPath = name.split(".");
    let errorMessage: string | undefined;
    let currentError: any = errors;
    for (const key of errorPath) {
      currentError = currentError?.[key];
    }
    errorMessage = currentError?.message;

    return (
      <FormField name={name as string} label={label} required={required} error={errorMessage}>
        {component}
      </FormField>
    );
  };

  // Tab-based validation: define required fields per tab
  const requiredFieldsPerTab: string[][] = [
    // Personal Information
    [
      "firstName",
      "lastName",
      "tcNumber",
      "birthDate",
      "birthPlace",
      "gender",
      "maritalStatus",
      "numberOfChildren",
      "profession",
    ],
    // Contact Information
    ["phone", "residenceAddress"],
    // Additional Information
    ["militaryStatus"],
    // Education
    [],
    // Work Experience
    [],
    // Position Information
    ["targetPositionType", "targetWorkLocation"],
    // Documents
    [],
    // Declaration
    ["hasAcceptedDeclaration"],
  ];

  function getNestedError(source: any, path: string) {
    if (!source || !path) return undefined;
    return path.split(".").reduce((acc: any, key) => (acc ? acc[key] : undefined), source);
  }

  async function goNextTab() {
    const currentRequired = requiredFieldsPerTab[activeIndex] ?? [];
    const isValid = currentRequired.length ? await trigger(currentRequired as any) : true;
    if (!isValid) {
      const currentValues = getValues(currentRequired as any);
      const fieldErrors: Record<string, unknown> = {};
      currentRequired.forEach((name) => {
        fieldErrors[name] = getNestedError(errors, name);
      });

      // Detailed debug log for required-field validation
      console.groupCollapsed(`[JobApplicationForm] Tab validation failed (index: ${activeIndex})`);
      console.info("Required field names:", currentRequired);
      console.info("Current values:", currentValues);
      console.info("Field errors:", fieldErrors);
      console.info("Full form errors object:", errors);
      console.groupEnd();

      toast.current?.show({ severity: "warn", summary: t("Validation"), detail: t("Please fill required fields") });
      return;
    }
    setActiveIndex((prev) => Math.min(prev + 1, 8));
  }

  function goPrevTab() {
    setActiveIndex((prev) => Math.max(prev - 1, 0));
  }

  const dialogFooter = (
    <div className="flex gap-2 justify-content-end">
      <Button
        label={t("Back")}
        icon="pi pi-angle-left"
        className="p-button-text"
        onClick={goPrevTab}
        disabled={activeIndex === 0}
      />
      <Button
        label={t("Next")}
        iconPos="right"
        icon="pi pi-angle-right"
        className="p-button-text"
        onClick={goNextTab}
        disabled={activeIndex === 7}
      />
    </div>
  );
  
  const dialogHeader = (
    <div className="flex align-items-center justify-content-between w-full">
      <span>{isEditMode ? t("Edit Job Application") : t("New Job Application")}</span>
      <div className="flex gap-2">
        <Button
          label={isEditMode ? t("Update") : t("Submit")}
          icon="pi pi-check"
          className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
          onClick={handleSubmit(handleFormSubmit, handleFormInvalid)}
          disabled={submitting || createLoading || updateLoading}
          loading={submitting || createLoading || updateLoading}
          title={isEditMode ? t("Update") : t("Submit")}
        />
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          className="p-button p-component p-button-icon-only p-button-rounded p-button-danger mr-2"
          onClick={onHide}
          title={t("Cancel")}
        />
      </div>
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        visible={visible}
        style={{ width: "80vw", height: "90vh" }}
        header={dialogHeader}
        closable={false}
        modal
        footer={dialogFooter}
        onHide={onHide}
        //maximizable
      >
        <div style={{ position: "relative" }}>
          {(submitting || createLoading || updateLoading) && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(255,255,255,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <ProgressSpinner />
            </div>
          )}
          <form
            onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
            className="formgrid grid"
            style={{ opacity: submitting || createLoading || updateLoading ? 0.6 : 1 }}
          >
            <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} className="col-12">
              {/* Personal Information Tab */}
              <TabPanel header={t("Personal Information")} leftIcon="pi pi-user mr-2">
                <div className="formgrid grid">
                  {renderFormField(
                    "firstName",
                    t("First Name"),
                    <Controller
                      name="firstName"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.firstName ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your first name")}
                          onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "lastName",
                    t("Last Name"),
                    <Controller
                      name="lastName"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.lastName ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your last name")}
                          onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                        />
                      )}
                    />,
                    true,
                  )}
                  {alHakeemFlag &&
                    renderFormField(
                      "nationality",
                      t("Nationality"),
                      <Controller
                        name="nationality"
                        control={control}
                        render={({ field }) => (
                          <Dropdown
                            {...field}
                            options={nationalityOptions}
                            className={errors.nationality ? "p-invalid w-full" : "w-full"}
                            placeholder={t("Select nationality")}
                            onChange={(e) => {
                              field.onChange(e.value); // RHF güncelle
                              setNat(e.value); // yerel state güncelle
                              console.log("e.value", e.value);
                            }}
                          />
                        )}
                      />,
                      true,
                    )}

                  {renderFormField(
                    "tcNumber",
                    t("TC Identity Number"),
                    <Controller
                      name="tcNumber"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.tcNumber ? "p-invalid w-full" : "w-full"}
                          placeholder={!alHakeemFlag ? t("Enter your TC number") : t("Identity Number")}
                          {...(!alHakeemFlag ? { maxLength: 11 } : { maxLength: 16, minLength: 8 })}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "birthPlace",
                    t("Birth Place"),
                    <Controller
                      name="birthPlace"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.birthPlace ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your birth place (e.g., Ankara)")}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "birthDate",
                    t("Birth Date"),
                    <Controller
                      name="birthDate"
                      control={control}
                      render={({ field }) => (
                        <Calendar
                          {...field}
                          value={field.value ? new Date(field.value) : null}
                          onChange={(e) =>
                            field.onChange(e.value instanceof Date ? e.value.toISOString().split("T")[0] : e.value)
                          }
                          locale={language}
                          className={errors.birthDate ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Select your birth date")}
                          dateFormat="dd.mm.yy"
                          showIcon
                          maxDate={new Date()}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "gender",
                    t("Gender"),
                    <Controller
                      name="gender"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={GenderOptions}
                          className={errors.gender ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Select gender")}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "maritalStatus",
                    t("Marital Status"),
                    <Controller
                      name="maritalStatus"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={MaritalStatusOptions}
                          className={errors.maritalStatus ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Select marital status")}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "numberOfChildren",
                    t("Number of Children"),
                    <Controller
                      name="numberOfChildren"
                      control={control}
                      render={({ field }) => (
                        <InputNumber
                          inputRef={field.ref}
                          name={field.name}
                          value={typeof field.value === "number" ? field.value : Number(field.value) || 0}
                          onValueChange={(e) => field.onChange(e.value ?? 0)}
                          onBlur={field.onBlur}
                          className={errors.numberOfChildren ? "p-invalid w-full" : "w-full"}
                          placeholder="0"
                          min={0}
                          max={20}
                        />
                      )}
                    />,
                    true, // Required
                  )}

                  {renderFormField(
                    "profession",
                    t("Profession"),
                    <Controller
                      name="profession"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.profession ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your profession (e.g., Engineer, Teacher)")}
                        />
                      )}
                    />,
                    true, // Required
                  )}
                </div>
              </TabPanel>

              {/* Contact Information Tab */}
              <TabPanel header={t("Contact Information")} leftIcon="pi pi-phone mr-2">
                <div className="formgrid grid">
                  {renderFormField(
                    "email",
                    t("Email"),
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          type="email"
                          className={errors.email ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your email address")}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "phone",
                    t("Phone"),
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className={errors.phone ? "p-invalid w-full" : "w-full"}
                          {...(!alHakeemFlag ? { placeholder: t("90XXXXXXXXXX") } : { placeholder: t("Phone Number") })}
                          {...(!alHakeemFlag ? { maxLength: 12 } : { maxLength: 15, minLength: 8 })}
                        />
                      )}
                    />,
                    true,
                  )}

                  {renderFormField(
                    "residenceAddress",
                    t("Residence Address"),
                    <Controller
                      name="residenceAddress"
                      control={control}
                      render={({ field }) => (
                        <InputTextarea
                          {...field}
                          className={errors.residenceAddress ? "p-invalid w-full" : "w-full"}
                          placeholder={t("Enter your full address (Neighborhood, Street, Apartment, District, City)")}
                          rows={3}
                          onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                        />
                      )}
                    />,
                    true,
                  )}
                </div>
              </TabPanel>

              {/* Additional Information Tab */}
              <TabPanel header={t("Additional Information")} leftIcon="pi pi-info-circle mr-2">
                <div className="formgrid grid">
                  {renderFormField(
                    "retirementStatus",
                    t("Retirement Status"),
                    <Controller
                      name="retirementStatus"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={RetirementStatusOptions}
                          className="w-full"
                          placeholder={t("Select retirement status")}
                        />
                      )}
                    />,
                  )}

                  {genderValue !== "FEMALE" &&
                    renderFormField(
                      "militaryStatus",
                      t("Military Status"),
                      <Controller
                        name="militaryStatus"
                        control={control}
                        render={({ field }) => (
                          <Dropdown
                            {...field}
                            options={MilitaryStatusOptions}
                            className={errors.militaryStatus ? "p-invalid w-full" : "w-full"}
                            placeholder={t("Select military status")}
                          />
                        )}
                      />,
                      true,
                    )}

                  {watch("militaryStatus") === "EXEMPT" &&
                    renderFormField(
                      "militaryExemptionReason",
                      t("Military Exemption Reason"),
                      <Controller
                        name="militaryExemptionReason"
                        control={control}
                        render={({ field }) => (
                          <InputText
                            {...field}
                            className={errors.militaryExemptionReason ? "p-invalid w-full" : "w-full"}
                            placeholder={t("Enter military exemption reason")}
                          />
                        )}
                      />,
                      true,
                    )}

                  {!alHakeemFlag &&
                    renderFormField(
                      "iskurRegistrationNumber",
                      t("İŞKUR Registration Number"),
                      <Controller
                        name="iskurRegistrationNumber"
                        control={control}
                        render={({ field }) => (
                          <InputText
                            {...field}
                            className="w-full"
                            placeholder={t("İŞKUR registration number (optional)")}
                          />
                        )}
                      />,
                    )}

                  <div className="col-12">
                    <Divider />
                    <Panel>
                      <div className="formgrid grid">
                        <div className="field col-12 md:col-6">
                          <label>
                            <Controller
                              name="hasPhysicalDisability"
                              control={control}
                              render={({ field }) => <Checkbox {...field} checked={field.value} className="mr-2" />}
                            />
                            {t("Do you have a physical disability?")}
                          </label>
                        </div>

                        <div className="field col-12 md:col-6">
                          <label>
                            <Controller
                              name="hasCriminalRecord"
                              control={control}
                              render={({ field }) => <Checkbox {...field} checked={field.value} className="mr-2" />}
                            />
                            {t("Do you have a criminal record?")}
                          </label>
                        </div>
                      </div>
                    </Panel>
                  </div>
                </div>
              </TabPanel>

              {/* Education Tab */}
              <TabPanel header={t("Education")} leftIcon="pi pi-book mr-2">
                <div className="formgrid grid">
                  {renderFormField(
                    "educationLevel",
                    t("Education Level"),
                    <Controller
                      name="educationLevel"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={EducationLevelOptions}
                          className="w-full"
                          placeholder={t("Select education level")}
                        />
                      )}
                    />,
                  )}

                  {renderFormField(
                    "graduationYear",
                    t("Graduation Year"),
                    <Controller
                      name="graduationYear"
                      control={control}
                      render={({ field }) => <InputText {...field} className="w-full" placeholder={t("e.g., 2024")} />}
                    />,
                  )}

                  {renderFormField(
                    "graduationPlace",
                    t("Graduation Place"),
                    <Controller
                      name="graduationPlace"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className="w-full"
                          placeholder={t("e.g., Ankara")}
                          onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                        />
                      )}
                    />,
                  )}

                  {renderFormField(
                    "schoolNameAndDepartment",
                    t("School Name and Department"),
                    <Controller
                      name="schoolNameAndDepartment"
                      control={control}
                      render={({ field }) => (
                        <InputText
                          {...field}
                          className="w-full"
                          placeholder={t("e.g., Ankara University - Computer Engineering")}
                          onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                        />
                      )}
                    />,
                  )}

                  {renderFormField(
                    "computerSkillLevel",
                    t("Computer Skill Level"),
                    <Controller
                      name="computerSkillLevel"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={ComputerSkillLevelOptions}
                          className="w-full"
                          placeholder={t("Select computer skill level")}
                        />
                      )}
                    />,
                  )}
                </div>

                <div className="col-12 mt-4">
                  <div className="flex justify-content-between align-items-center mb-3">
                    <h5>{t("Additional Educations")}</h5>
                    <Button
                      type="button"
                      icon="pi pi-plus"
                      label={t("Add Education")}
                      className="p-button-outlined p-button-sm"
                      onClick={() =>
                        appendAdditionalEducation({
                          educationLevel: "",
                          schoolName: "",
                          graduationPlace: "",
                          graduationYear: "",
                        })
                      }
                      disabled={additionalEducationFields.length >= 3}
                    />
                  </div>
                  {additionalEducationFields.length >= 3 && (
                    <small className="text-color-secondary">{t("Maximum 3 additional educations allowed")}</small>
                  )}
                </div>

                {additionalEducationFields.map((field, index) => (
                  <div className="col-12" key={field.id}>
                    <Panel header={t("Additional Education") + ` ${index + 1}`} className="mb-3">
                      <div className="formgrid grid">
                        {renderFormField(
                          `additionalEducations.${index}.educationLevel`,
                          t("Education Level"),
                          <Controller
                            name={`additionalEducations.${index}.educationLevel`}
                            control={control}
                            render={({ field }) => (
                              <Dropdown
                                {...field}
                                options={EducationLevelOptions}
                                className="w-full"
                                placeholder={t("Select education level")}
                              />
                            )}
                          />,
                        )}

                        {renderFormField(
                          `additionalEducations.${index}.graduationYear`,
                          t("Graduation Year"),
                          <Controller
                            name={`additionalEducations.${index}.graduationYear`}
                            control={control}
                            render={({ field }) => (
                              <InputText {...field} className="w-full" placeholder={t("e.g., 2024")} />
                            )}
                          />,
                        )}

                        {renderFormField(
                          `additionalEducations.${index}.graduationPlace`,
                          t("Graduation Place"),
                          <Controller
                            name={`additionalEducations.${index}.graduationPlace`}
                            control={control}
                            render={({ field }) => (
                              <InputText
                                {...field}
                                className="w-full"
                                placeholder={t("e.g., Ankara")}
                                onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                              />
                            )}
                          />,
                        )}

                        {renderFormField(
                          `additionalEducations.${index}.schoolName`,
                          t("School Name and Department"),
                          <Controller
                            name={`additionalEducations.${index}.schoolName`}
                            control={control}
                            render={({ field }) => (
                              <InputText
                                {...field}
                                className="w-full"
                                placeholder={t("e.g., Ankara University - Computer Engineering")}
                                onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                              />
                            )}
                          />,
                        )}

                        <div className="field col-12 flex justify-content-end">
                          <Button
                            type="button"
                            icon="pi pi-trash"
                            label={t("Remove")}
                            className="p-button-danger p-button-outlined"
                            onClick={() => removeAdditionalEducation(index)}
                          />
                        </div>
                      </div>
                    </Panel>
                  </div>
                ))}

                <Divider className="col-12" />

                {/* Languages Section */}
                <Panel header={t("Foreign Languages")} className="mb-3">
                  <div className="flex justify-content-between align-items-center mb-3">
                    <h6>{t("Known Languages")}</h6>
                    <Button
                      type="button"
                      icon="pi pi-plus"
                      label={t("Add Language")}
                      className="p-button-outlined p-button-sm"
                      onClick={() => appendLanguage({ language: "", level: "" })}
                    />
                  </div>

                  {languageFields.map((field, index) => (
                    <div key={field.id} className="formgrid grid mb-2">
                      <div className="field col-5">
                        <Controller
                          name={`languages.${index}.language`}
                          control={control}
                          render={({ field }) => (
                            <InputText {...field} className="w-full" placeholder={t("Language (e.g., English)")} />
                          )}
                        />
                      </div>
                      <div className="field col-5">
                        <Controller
                          name={`languages.${index}.level`}
                          control={control}
                          render={({ field }) => (
                            <Dropdown
                              {...field}
                              options={[
                                { label: t("Beginner"), value: "BEGINNER" },
                                { label: t("Intermediate"), value: "INTERMEDIATE" },
                                { label: t("Advanced"), value: "ADVANCED" },
                                { label: t("Native"), value: "NATIVE" },
                              ]}
                              className="w-full"
                              placeholder={t("Select level")}
                            />
                          )}
                        />
                      </div>
                      <div className="field col-2">
                        <Button
                          type="button"
                          icon="pi pi-trash"
                          className="p-button-danger p-button-outlined"
                          onClick={() => removeLanguage(index)}
                        />
                      </div>
                    </div>
                  ))}
                </Panel>
              </TabPanel>

              {/* Work Experience Tab */}
              <TabPanel header={t("Work Experience")} leftIcon="pi pi-briefcase mr-2">
                <div className="formgrid grid">
                  {renderFormField(
                    "workExperience.hasWorkedBefore",
                    t("Have you worked in a job?"),
                    <Controller
                      name="workExperience.hasWorkedBefore"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          {...field}
                          options={[
                            { label: t("Yes"), value: "evet" },
                            { label: t("No"), value: "hayir" },
                          ]}
                          className="w-full"
                          placeholder={t("Select an option")}
                        />
                      )}
                    />,
                  )}

                  {hasWorkedBefore === "evet" && (
                    <>
                      {renderFormField(
                        "workExperience.isCurrentlyWorking",
                        t("Are you currently working?"),
                        <Controller
                          name="workExperience.isCurrentlyWorking"
                          control={control}
                          render={({ field }) => (
                            <Dropdown
                              {...field}
                              value={field.value ?? "hayir"}
                              options={[
                                { label: t("Currently working"), value: "evet" },
                                { label: t("Not currently working"), value: "hayir" },
                              ]}
                              onChange={(e) => field.onChange(e.value)}
                              className="w-full"
                              placeholder={t("Select an option")}
                            />
                          )}
                        />,
                        true,
                      )}

                      {renderFormField(
                        "workExperience.mainExperience.lastWorkplaceName",
                        t("Company Name"),
                        <Controller
                          name="workExperience.mainExperience.lastWorkplaceName"
                          control={control}
                          render={({ field }) => (
                            <InputText
                              {...field}
                              className="w-full"
                              placeholder={t("Enter company name")}
                              onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                            />
                          )}
                        />,
                        true,
                      )}

                      {renderFormField(
                        "workExperience.mainExperience.jobTitle",
                        t("Field of Work"),
                        <Controller
                          name="workExperience.mainExperience.jobTitle"
                          control={control}
                          render={({ field }) => (
                            <InputText
                              {...field}
                              className="w-full"
                              placeholder={t("Specify your field of work")}
                              onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                            />
                          )}
                        />,
                        true,
                      )}

                      {renderFormField(
                        "workExperience.mainExperience.startDate",
                        t("Start Date"),
                        <Controller
                          name="workExperience.mainExperience.startDate"
                          control={control}
                          render={({ field }) => (
                            <Calendar
                              {...field}
                              value={field.value ? new Date(field.value) : null}
                              onChange={(e) =>
                                field.onChange(e.value instanceof Date ? e.value.toISOString().split("T")[0] : e.value)
                              }
                              locale={language}
                              className="w-full"
                              placeholder={t("dd.mm.yyyy")}
                              dateFormat="dd.mm.yy"
                              showIcon
                              maxDate={new Date()}
                            />
                          )}
                        />,
                        true,
                      )}

                      {isCurrentlyWorkingValue !== "evet" &&
                        renderFormField(
                          "workExperience.mainExperience.endDate",
                          t("End Date"),
                          <Controller
                            name="workExperience.mainExperience.endDate"
                            control={control}
                            render={({ field }) => (
                              <>
                                <Calendar
                                  {...field}
                                  value={field.value ? new Date(field.value) : null}
                                  onChange={(e) =>
                                    field.onChange(
                                      e.value instanceof Date ? e.value.toISOString().split("T")[0] : e.value,
                                    )
                                  }
                                  locale={language}
                                  className="w-full"
                                  placeholder={t("dd.mm.yyyy")}
                                  dateFormat="dd.mm.yy"
                                  showIcon
                                  maxDate={new Date()}
                                />
                                <small className="text-color-secondary">
                                  {t("If you are not currently working, enter your end date")}
                                </small>
                              </>
                            )}
                          />,
                          true,
                        )}

                      {renderFormField(
                        "workExperience.mainExperience.leavingReason",
                        t("Reason for Leaving"),
                        <Controller
                          name="workExperience.mainExperience.leavingReason"
                          control={control}
                          render={({ field }) => (
                            <InputTextarea
                              {...field}
                              className="w-full"
                              placeholder={t("Specify your reason for leaving")}
                              rows={3}
                            />
                          )}
                        />,
                        isCurrentlyWorkingValue !== "evet",
                      )}

                      <Divider />

                      <div className="field col-12">
                        <div className="flex justify-content-between align-items-center mb-3">
                          <h5>{t("Additional Work Experiences")}</h5>
                          <Button
                            type="button"
                            icon="pi pi-plus"
                            label={t("Add Additional Work Experience")}
                            className="p-button-outlined p-button-sm"
                            onClick={() =>
                              appendAdditionalExperience({
                                workplaceName: "",
                                jobTitle: "",
                                startDate: "",
                                endDate: "",
                                leavingReason: "",
                              })
                            }
                            disabled={additionalExperienceFields.length >= 4}
                          />
                        </div>
                        {additionalExperienceFields.length >= 4 && (
                          <small className="text-color-secondary">
                            {t("Maximum 4 additional work experiences allowed")}
                          </small>
                        )}
                      </div>

                      {additionalExperienceFields.map((field, index) => (
                        <React.Fragment key={field.id}>
                          <div className="field col-12">
                            <Panel header={t("Additional Work Experience") + ` ${index + 1}`} className="mb-3">
                              <div className="formgrid grid">
                                {renderFormField(
                                  `workExperience.additionalExperiences.${index}.workplaceName`,
                                  t("Company Name"),
                                  <Controller
                                    name={`workExperience.additionalExperiences.${index}.workplaceName`}
                                    control={control}
                                    render={({ field }) => (
                                      <InputText
                                        {...field}
                                        className="w-full"
                                        placeholder={t("Enter company name")}
                                        onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                                      />
                                    )}
                                  />,
                                  true,
                                )}

                                {renderFormField(
                                  `workExperience.additionalExperiences.${index}.jobTitle`,
                                  t("Field of Work"),
                                  <Controller
                                    name={`workExperience.additionalExperiences.${index}.jobTitle`}
                                    control={control}
                                    render={({ field }) => (
                                      <InputText
                                        {...field}
                                        className="w-full"
                                        placeholder={t("Specify your field of work")}
                                        onChange={(e) => field.onChange(e.target.value.toLocaleUpperCase("tr-TR"))}
                                      />
                                    )}
                                  />,
                                  true,
                                )}

                                {renderFormField(
                                  `workExperience.additionalExperiences.${index}.startDate`,
                                  t("Start Date"),
                                  <Controller
                                    name={`workExperience.additionalExperiences.${index}.startDate`}
                                    control={control}
                                    render={({ field }) => (
                                      <Calendar
                                        {...field}
                                        value={field.value ? new Date(field.value) : null}
                                        onChange={(e) =>
                                          field.onChange(
                                            e.value instanceof Date ? e.value.toISOString().split("T")[0] : e.value,
                                          )
                                        }
                                        locale={language}
                                        className="w-full"
                                        placeholder={t("dd.mm.yyyy")}
                                        dateFormat="dd.mm.yy"
                                        showIcon
                                        maxDate={new Date()}
                                      />
                                    )}
                                  />,
                                  true,
                                )}

                                {renderFormField(
                                  `workExperience.additionalExperiences.${index}.endDate`,
                                  t("End Date"),
                                  <Controller
                                    name={`workExperience.additionalExperiences.${index}.endDate`}
                                    control={control}
                                    render={({ field }) => (
                                      <Calendar
                                        {...field}
                                        value={field.value ? new Date(field.value) : null}
                                        onChange={(e) =>
                                          field.onChange(
                                            e.value instanceof Date ? e.value.toISOString().split("T")[0] : e.value,
                                          )
                                        }
                                        locale={language}
                                        className="w-full"
                                        placeholder={t("dd.mm.yyyy")}
                                        dateFormat="dd.mm.yy"
                                        showIcon
                                        maxDate={new Date()}
                                      />
                                    )}
                                  />,
                                )}

                                {renderFormField(
                                  `workExperience.additionalExperiences.${index}.leavingReason`,
                                  t("Reason for Leaving"),
                                  <Controller
                                    name={`workExperience.additionalExperiences.${index}.leavingReason`}
                                    control={control}
                                    render={({ field }) => (
                                      <InputTextarea
                                        {...field}
                                        className="w-full"
                                        placeholder={t("Specify your reason for leaving")}
                                        rows={2}
                                      />
                                    )}
                                  />,
                                )}

                                <div className="field col-12 flex justify-content-end">
                                  <Button
                                    type="button"
                                    icon="pi pi-trash"
                                    label={t("Remove")}
                                    className="p-button-danger p-button-outlined"
                                    onClick={() => removeAdditionalExperience(index)}
                                  />
                                </div>
                              </div>
                            </Panel>
                          </div>
                        </React.Fragment>
                      ))}
                    </>
                  )}
                </div>
              </TabPanel>

              {/* Position Information Tab */}
              <TabPanel header={t("Position Information")} leftIcon="pi pi-briefcase mr-2">
                <PositionSection
                  control={control as any}
                  errors={errors as any}
                  PositionTypeOptions={alHakeemFlag ? alHakeemPositionTypeOptions : PositionTypeOptions}
                />
                <Divider />
                {/* References Section */}
                <Panel header={t("References")}>
                  <div className="flex justify-content-between align-items-center mb-3">
                    <h6>{t("Reference Information (Optional)")}</h6>
                    <Button
                      type="button"
                      icon="pi pi-plus"
                      label={t("Add Reference")}
                      className="p-button-outlined p-button-sm"
                      onClick={() => appendReference({ name: "", profession: "", phone: "" })}
                    />
                  </div>
                  {referenceFields.map((field, index) => (
                    <div key={field.id} className="formgrid grid mb-3">
                      <div className="field col-4">
                        <label>{t("Reference Name")}</label>
                        <Controller
                          name={`references.${index}.name`}
                          control={control}
                          render={({ field }) => (
                            <InputText {...field} className="w-full" placeholder={t("Reference name")} />
                          )}
                        />
                      </div>
                      <div className="field col-3">
                        <label>{t("Profession")}</label>
                        <Controller
                          name={`references.${index}.profession`}
                          control={control}
                          render={({ field }) => (
                            <InputText {...field} className="w-full" placeholder={t("Reference profession")} />
                          )}
                        />
                      </div>
                      <div className="field col-3">
                        <label>{t("Phone")}</label>
                        <Controller
                          name={`references.${index}.phone`}
                          control={control}
                          render={({ field }) => (
                            <InputText {...field} className="w-full" placeholder="0535 123 45 67" />
                          )}
                        />
                      </div>
                      <div className="field col-2 flex align-items-end">
                        <Button
                          type="button"
                          icon="pi pi-trash"
                          className="p-button-danger p-button-outlined"
                          onClick={() => removeReference(index)}
                        />
                      </div>
                    </div>
                  ))}
                </Panel>
              </TabPanel>

              {/* Documents Tab */}
              <TabPanel header={t("Documents")} leftIcon="pi pi-file mr-2">
                <DocumentsSection
                  editingApplicationUid={editingData?.uid}
                  editingApplicantUid={editingData?.applicant?.uid}
                  onQueue={handleQueue}
                  onSavedStateChange={handleSavedState}
                  queuedDocs={queuedDocs}
                  refreshKey={documentsRefreshKey}
                />
              </TabPanel>

              {/* Declaration Tab */}
              <TabPanel header={t("Declaration")} leftIcon="pi pi-check mr-2">
                <div className="formgrid grid">
                  <div className="field col-12">
                    <Panel header={t("Declaration")}>
                      <div className="p-3 border-1 border-300 border-round bg-gray-50">
                        <p className="text-sm line-height-3 mb-3">
                          <strong>{t("DECLARATION:")}</strong>
                          <br />
                          {t(
                            "I hereby declare that all the information provided in this job application form is true and accurate to the best of my knowledge. I understand that any false statement or omission may result in disqualification from employment consideration or termination of employment if discovered later.",
                          )}
                        </p>
                      </div>

                      <div className="field mt-3">
                        <Controller
                          name="hasAcceptedDeclaration"
                          control={control}
                          render={({ field }) => (
                            <div className="flex align-items-center">
                              <Checkbox
                                {...field}
                                checked={field.value}
                                className={errors.hasAcceptedDeclaration ? "p-invalid mr-2" : "mr-2"}
                              />
                              <label className="text-sm">{t("I have read and accept the above declaration")} *</label>
                            </div>
                          )}
                        />
                        {errors.hasAcceptedDeclaration && (
                          <small className="p-error block mt-1">{errors.hasAcceptedDeclaration.message}</small>
                        )}
                      </div>
                    </Panel>
                  </div>
                </div>
              </TabPanel>
            </TabView>
          </form>
        </div>
      </Dialog>
    </>
  );
};
