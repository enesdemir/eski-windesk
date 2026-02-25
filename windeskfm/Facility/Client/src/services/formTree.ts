import env from "@env";
import axios from "axios";

const url = env.VITE_API_WINFORM + "type";

interface TitleFormInterface {
  identifierLabelDto: {
    identifier: string;
    label: string[];
  };
  code: string;
  name: string;
  tag?: string[];
  description?: string;
}

interface PropertyInterface {
  identifierLabelDto: {
    identifier: string;
    label: string[];
    identifier_target?: string;
    label_target?: string[];
  };
  label: string;
  variableDataType: string;
  inputType: string;
  otherDataSource: string;
  rules: string[];
  defaultValue: string;
  options: string[];
  placeholder: string;
  label2: string;
  index: string;
  tag: string[];
  description: string;
}

interface FindPropertyInterface {
  label: string[];
  code: string;
}

interface TaskTypeFormInterface {
  label: string[];
  identifier: string;
}

interface ActionInterface {
  typeCode: string;
  actionCode: string;
  actionData: any;
}

const findForms = async () => {
  return axios.get(url);
};

const findFormsByLabel = async (label: string[]) => {
  return axios.post(url + "/label/findSubTypeTree/", { label });
};

const findProperties = async (findProperty: FindPropertyInterface) => {
  return axios.post(url + "/label/code/properties", findProperty);
};

const findTaskTypeForms = async (taskTypeForm: TaskTypeFormInterface) => {
  return axios.post(url + "/TypesTypeCode/findTypes", taskTypeForm);
};

const findFormMainLabel = async (formId: string) => {
  return axios.get(url + "/type/parent/" + formId);
};

const findActions = async () => {
  return axios.get(url + "/type/actions");
};

const createTitle = async (title: TitleFormInterface) => {
  return axios.post(url + "/info/", title);
};

const createForm = async (title: TitleFormInterface) => {
  return axios.post(url, title);
};

const createProperty = async (property: PropertyInterface) => {
  return axios.post(url + "/properties/", property);
};

const createAction = async (action: ActionInterface) => {
  return axios.post(url + "/create/action/", action);
};

const makeAction = async (action: any) => {
  return axios.post(url + "/make/action/", action);
};

const updateProperty = async (property: PropertyInterface) => {
  return axios.patch(url + "/properties", property);
};

const taskTypeFormControl = async (taskTypeForm: FindPropertyInterface) => {
  return axios.post(url + "/label/code", taskTypeForm);
};

const getProperties = async (id: string) => {
  return axios.get(url + id);
};

const getPropertiesWithName = async (name: string) => {
  return axios.get(`${url}active/name/${name}`);
};

const create = async (form: any) => {
  return axios.post(url, form);
};

const update = async (id: string) => {
  return axios.patch(url + "/" + id);
};

const remove = async (id: string) => {
  return axios.delete(url + id);
};

const service = {
  findForms,
  findFormsByLabel,
  findProperties,
  findTaskTypeForms,
  findFormMainLabel,
  findActions,
  createTitle,
  createForm,
  createProperty,
  createAction,
  makeAction,
  updateProperty,
  getProperties,
  getPropertiesWithName,
  create,
  remove,
  update,
  taskTypeFormControl,
};

export default service;
