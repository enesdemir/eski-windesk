import {
  useWorkorderCreateForm,
  useWorkorderForms,
  useWorkorderFormTypes,
  useWorkorderUpdateForm,
  useWorkorderFormById,
} from "./workorder.form.hooks";

export enum Service {
  Workspace = "workspace",
  // Asset = "asset"
}

export const services = [
  Service.Workspace,
  // Service.Asset
];

export const serviceHookMapper = {
  [Service.Workspace]: {
    useFormTypes: useWorkorderFormTypes,
    useForms: useWorkorderForms,
    useCreateForm: useWorkorderCreateForm,
    useUpdateForm: useWorkorderUpdateForm,
    useFormById: useWorkorderFormById,
  },
};

export const useFormTypes = (service: Service, { realm }: { realm: string }, where: any = {}) => {
  return serviceHookMapper[service].useFormTypes({ realm }, where);
};

export const useForms = (service: Service, { formTypeId }: { formTypeId: number }) => {
  return serviceHookMapper[service].useForms({ formTypeId });
};

export const useCreateForm = (service: Service) => {
  return serviceHookMapper[service].useCreateForm();
};

export const useUpdateForm = (service: Service) => {
  return serviceHookMapper[service].useUpdateForm();
};

export const useFormById = (service: Service) => {
  return serviceHookMapper[service].useFormById();
};
