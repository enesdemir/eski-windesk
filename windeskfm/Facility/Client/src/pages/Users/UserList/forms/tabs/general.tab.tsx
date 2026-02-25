import { t } from "i18next";
import { Dropdown } from "primereact/dropdown";
import { FileUpload } from "primereact/fileupload";
import { InputSwitch } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import axios from "axios";

import TimezoneOptions from "../../../../../DataSets/TimezoneOptions";
import "../style/generalTab.scss";
import { Controller } from "react-hook-form";
import UsersService from "@/services/users";
import env from '@env'
import useToast from "@hooks/useToast";
import { useRef } from "react";
import { SignumLoading } from "@/components/SignumComponents";
import { handleNameKeyDown, handleNamePaste } from "@/utils/nameInput.utils";

interface Params {
  register: any;
  editDia: any;
  addDia: any;
  data: any;
  errors: any;
  labelStyle: any;
  checkedmail: any;
  handleCheckboxChange: any;
  Image: any;
  onUpload: any;
  checkeddeactive: any;
  setCheckeddeactive: any;
  checkedexternaluser: any;
  setCheckedexternaluser: any;
  categories: any;
  selectedCategory: any;
  setSelectedCategory: any;
  password: any;
  handlePasswordChange: any;
  confirmPassword: any;
  handleConfirmPasswordChange: any;
  passwordsMatch: any;
  checkedtemporary: any;
  handleCheckboxChangeTemporary: any;
  checkedlogoutall: any;
  handleCheckboxChangeLogoutAll: any;
  selectedTimeZone: any;
  handleTimeZoneChange: any;
  selectedLanguage: any;
  handleLanguageChange: any;
  dateFormat: any;
  setSelectedDateFormat: any;
  selectedDateFormat: any;
  Languages: any;
  handleCategoriesLandingChange: any;
  selectedCategorylandingpage: any;
  setSelectedCategorylandingpage: any;
  categorieslandingpage: any;
  handleCategoriesChange: any;
  handleDateFormatChange: any;
  control: any;
  refetch: () => void;
  imageUrl: any;
  userformLoading: any;
}
const GeneralTab = ({
  register,
  editDia,
  addDia,
  data,
  errors,
  labelStyle,
  checkedmail,
  handleCheckboxChange,
  Image,
  onUpload,
  checkeddeactive,
  setCheckeddeactive,
  checkedexternaluser,
  setCheckedexternaluser,
  categories,
  selectedCategory,
  setSelectedCategory,
  password,
  handlePasswordChange,
  confirmPassword,
  handleConfirmPasswordChange,
  passwordsMatch,
  checkedtemporary,
  handleCheckboxChangeTemporary,
  checkedlogoutall,
  handleCheckboxChangeLogoutAll,
  selectedTimeZone,
  handleTimeZoneChange,
  selectedLanguage,
  handleLanguageChange,
  dateFormat,
  setSelectedDateFormat,
  selectedDateFormat,
  Languages,
  handleCategoriesLandingChange,
  selectedCategorylandingpage,
  setSelectedCategorylandingpage,
  categorieslandingpage,
  handleCategoriesChange,
  handleDateFormatChange,
  control,
  refetch,
  imageUrl,
  userformLoading
}: Params) => {
  const { toast } = useToast();

  const fileUploadRef = useRef<any>(null); // Reference for FileUpload

  const uploadImage = (e: any) => {
    const file = e.files[0];
    console.log("file", file);
    
    const urlAdd = env.VITE_API_USER + "user/users/addPicture/" + data?.id;
    const urlUpdate = env.VITE_API_USER + "user/users/updatePicture/" + data?.id;
    const formData = new FormData();
    formData.append("file", file);

    if (imageUrl!=="") {
      axios
        .put(urlUpdate, formData)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File uploaded"),
            life: 3000,
          });
          refetch();
          fileUploadRef.current.clear(); 
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } 
    else {
      axios
        .post(urlAdd, formData)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File uploaded"),
            life: 3000,
          });
          refetch();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };
  console.log("data", data);
  return (
    <>
      {" "}
      {
        userformLoading ? <SignumLoading /> : (
          <div className="grid">
        <div className="col-12 lg:col ">
          {!!editDia && (
            <>
              {/* ----------------------------------------------------------------NEW */}
              {/* -------------------------------------------------------- row-0*/}
              <div className="grid">
                <div className="col">
                  <div className="grid">
                    <div className="container">
                      {
                        imageUrl ? (
                          <div className="image-container pt-3" style={{ position: "relative", display: "inline-block" }}>
                            <Image src={imageUrl} alt="Image" width="125px" />
                          </div>
                        ) : (
                          <div className="image-container pt-3" style={{ position: "relative", display: "inline-block" }}>
                            <Image src="/assets/demo/images/avatar/profile.png" alt="Image" width="125px" />
                          </div>
                        )
                      }
                      <FileUpload
                        ref={fileUploadRef}
                        mode="basic"
                        name="demo[]"
                        accept="image/*"
                        maxFileSize={1000000}
                        onUpload={onUpload}
                        customUpload={true}
                        uploadHandler={uploadImage}
                        chooseLabel={t("Choose")}
                        className="ml-3 semi-transparent"
                        chooseOptions={{ label: t("Choose"), className: "p-button-rounded" }}
                        invalidFileSizeMessageSummary={""}
                        invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                      />
                    </div>
                    <div className="col ml-8">
                      <div>
                        <p className="font-bold text-xl mb-5">{data?.username}</p>
                      </div>
                      <div className=" flex justify-content-start shadow-none mb-2">
                        <InputSwitch
                          checked={checkeddeactive}
                          {...register("isActive")}
                          onChange={(e: any) => setCheckeddeactive(e.value)}
                        />

                        <label htmlFor="Deactivate" className="ml-2 font-bold">
                          {t("Deactivate")}
                        </label>
                      </div>
                      <div className=" flex justify-content-start shadow-none">
                        <InputSwitch
                          {...register("isExternal")}
                          checked={checkedexternaluser}
                          onChange={(e: any) => setCheckedexternaluser(e.value)}
                        />
                        <label htmlFor="External User" className="ml-2 font-bold">
                          {t("External User")}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                {/* <div className="col-4"></div> */}
              </div>
              {/* -------------------------------------------------------- row-1*/}
              {/* -------------------------------------------------------- id */}
              <div className="grid">
                <div className="col-4">
                  <span className="flex align-items-center  font-bold text-lg  " style={labelStyle}>
                    <label className="" htmlFor="id">
                      {t("ID")}
                    </label>
                  </span>
                  <InputText
                    disabled
                    className="flex align-items-center "
                    autoComplete="off"
                    defaultValue={data?.id || ""}
                    style={{ width: "100%" }}
                  />
                </div>{" "}
                {/* -------------------------------------------------------- username edit */}
                <div className="col-4">
                  <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                    <label htmlFor="input"> {t("User Name")}</label>
                  </span>
                  <InputText
                    {...register("username")}
                    disabled
                    className="flex align-items-center  font-bold  "
                    autoComplete="off"
                    defaultValue={data?.username || "-"}
                    style={{ width: "100%" }}
                  />
                </div>
                <p className="flex justify-content-start" style={{ color: "red" }}>
                  {errors.username?.message}
                </p>{" "}
                {/* -------------------------------------------------------- Creadted At */}
                <div className="col-4">
                  <span className="flex align-items-center  font-bold text-lg " style={labelStyle}>
                    <label htmlFor="input"> {t("Created At")}</label>
                  </span>
                  <InputText
                    disabled
                    className="flex align-items-center  font-bold "
                    autoComplete="off"
                    defaultValue={data?.createdAt || ""}
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              {/* ----------------------------------------------------------------NEW */}
            </>
          )}
          {!!addDia && (
            <>
              {/* -------------------------------------------------------- username  add*/}
              <div className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input">{t("User Name")}</label>
              </div>
              <InputText
                {...register("username")}
                className="flex align-items-center required w-full justify-content-end "
                autoComplete="off"
                defaultValue={data?.username || "-"}
                style={{ width: "100%" }}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.username?.message}
              </p>{" "}
            </>
          )}
          {/* end of the editdia or adddia */}
          {/* -------------------------------------------------------- row-2*/}
          <div className="grid">
            {/* -------------------------------------------------------- name */}
            <div className="col-4">
              <span className="flex align-items-center pr-4 font-bold text-lg w-4" style={labelStyle}>
                <label htmlFor="input"> {t("Name")}</label>
              </span>
              <InputText
                {...register("firstName")}
                className="flex align-items-center required w-full justify-content-end "
                autoComplete="off"
                defaultValue={data?.firstName || "-"}
                style={{ width: "100%" }}
                onKeyDown={handleNameKeyDown}
                onPaste={handleNamePaste}
              />

              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.firstName?.message}
              </p>
            </div>
            {/* -------------------------------------------------------- surname */}
            <div className="col-4">
              <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input"> {t("Surname")}</label>
              </span>
              <InputText
                {...register("lastName")}
                className="flex align-items-center required w-full justify-content-end "
                autoComplete="off"
                defaultValue={data?.lastName || "-"}
                style={{ width: "100%" }}
                onKeyDown={handleNameKeyDown}
                onPaste={handleNamePaste}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.lastName?.message}
              </p>{" "}
            </div>

            {/* -------------------------------------------------------- E-mail */}
            <div className="col-4">
              <span className="flex align-items-center  font-bold text-lg " style={labelStyle}>
                <label htmlFor="input"> {t("Email")}</label>
              </span>

              <InputText
                {...register("email")}
                className={`flex items-center w-full  required `}
                autoComplete="off"
                defaultValue={data?.email || "-"}
                //style={{ width: "100%" }}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.email?.message}
              </p>
            </div>
          </div>

          {/* -------------------------------------------------------- row-3*/}
          <div className="grid">
            {/* -------------------------------------------------------- company */}

            <div className="col-4">
              {!!addDia && <div className="col-offset-2"></div>}
              <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input"> {t("Company")}</label>
              </span>
              <InputText
                // disabled
                {...register("company")}
                className="flex align-items-center pb-1 w-full justify-content-end required"
                autoComplete="off"
                defaultValue={data?.company || "-"}
                style={{ width: "100%" }}
              />

              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.company?.message}
              </p>
            </div>
            {/* -------------------------------------------------------- department */}
            <div className="col-4">
              {!!addDia && <div className="col-offset-2"></div>}
              <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input"> {t("Department")}</label>
              </span>
              <InputText
                {...register("department")}
                className="flex align-items-center pb-1 w-full justify-content-end required"
                autoComplete="off"
                defaultValue={data?.department || "-"}
                style={{ width: "100%" }}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.department?.message}
              </p>{" "}
            </div>
            {/* -------------------------------------------------------- job title */}
            <div className="col-4">
              {!!addDia && <div className="col-offset-2"></div>}
              <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input">{t("Job Title")}</label>
              </span>
              <InputText
                {...register("jobTitle")}
                className="flex align-items-center pb-1 w-full justify-content-end required"
                autoComplete="off"
                defaultValue={data?.jobTitle || "-"}
                style={{ width: "100%" }}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.jobTitle?.message}
              </p>{" "}
            </div>
          </div>

          {/* -------------------------------------------------------- row-4 */}
          <div className="grid">
            {/* -------------------------------------------------------- tag */}
            <div className="col-4">
              {!!addDia && <div className="col-offset-2"></div>}
              <span className=" flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input">{t("Tag")}</label>
              </span>
              <InputText
                {...register("tag")}
                className="flex align-items-center pb-1 w-full justify-content-end required"
                autoComplete="off"
                defaultValue={data?.tag || "-"}
                style={{ width: "100%" }}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.tag?.message}
              </p>{" "}
            </div>
            {/* -------------------------------------------------------- TimeZone */}

            <div className="col-4">
              <div className=" flex  align-items-center justify-content-start font-bold text-lg">{t("Time Zone")}</div>
              <div className=" flex justify-content-start w-full">
                <Controller
                  name="timeZone"
                  control={control} // control prop from useForm()
                  defaultValue={selectedTimeZone}
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        handleTimeZoneChange(value);
                      }}
                      options={TimezoneOptions}
                      optionLabel="text"
                      placeholder={t("Select a City")}
                      className="w-full required"
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
              </div>

              <p className="flex justify-content-start " style={{ color: "red" }}>
                {errors.timeZone?.message}
              </p>
            </div>
            {/* -------------------------------------------------------- language */}

            <div className="col-4">
              <div className="  flex  align-items-center justify-content-start font-bold text-lg">{t("Language")}</div>
              <div className=" flex justify-content-start">
                <Controller
                  name="language"
                  control={control} // control prop from useForm()
                  defaultValue={selectedLanguage}
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        handleLanguageChange(value);
                      }}
                      options={Languages}
                      optionValue="key"
                      optionLabel="name"
                      placeholder={t("Select a Language")}
                      className="w-full required"
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
              </div>

              <p className="flex justify-content-start " style={{ color: "red" }}>
                {errors.language?.message}
              </p>
            </div>
          </div>
          {/* -------------------------------------------------------- row-5 */}
          <div className="grid">
            <div className="col-4">
              <div className="  flex  align-items-center justify-content-start font-bold text-lg">
                {t("Landing Page")}
              </div>
              <div className=" flex justify-content-start">
                <Controller
                  name="landingPage"
                  control={control} // control prop from useForm()
                  defaultValue={selectedCategorylandingpage}
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value); // Use e.value.key instead of value
                        handleCategoriesLandingChange(value);
                      }}
                      options={categorieslandingpage}
                      optionValue="key"
                      optionLabel="name"
                      placeholder={t("Select a Page")}
                      className="w-full required"
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
              </div>

              <p className="flex justify-content-start " style={{ color: "red" }}>
                {errors.landingPage?.message}
              </p>
            </div>
            <div className="col-4">
              <div className="  flex  align-items-center justify-content-start font-bold text-lg">
                {t("Access Type")}
              </div>
              <div className=" flex justify-content-start">
                {/* <Controller
                  name="accessType"
                  control={control} // control prop from useForm()
                  defaultValue={selectedCategory}
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value); // Use e.value.key instead of value
                        handleCategoriesChange(value);
                      }}
                      options={categories}
                      optionValue="key"
                      optionLabel="name"
                      placeholder={t("Select Type")}
                      className="w-full required"
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                /> */}

                <Dropdown
                  {...register("accessType")}
                  defaultValue={selectedCategory || ""}
                  value={selectedCategory}
                  onChange={handleCategoriesChange}
                  options={categories}
                  optionLabel="name"
                  placeholder={t("Select Type")}
                  className="w-full required"
                  emptyMessage={t("No Data Found")}
                />
              </div>

              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.accessType?.message}
              </p>
            </div>
            <div className="col-4">
              <div className="  flex  align-items-center justify-content-start font-bold text-lg">
                {t("Date Format")}
              </div>
              <div className=" flex justify-content-start">
                <Controller
                  name="dateFormat"
                  control={control} // control prop from useForm()
                  defaultValue={selectedDateFormat}
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value); // Use e.value.key instead of value
                        handleDateFormatChange(value);
                      }}
                      options={dateFormat}
                      optionValue="key"
                      optionLabel="name"
                      placeholder={t("Select a Date Format")}
                      className="w-full required"
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
              </div>

              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.dateFormat?.message}
              </p>
            </div>
          </div>
          {/* -------------------------------------------------------- row-6 */}
          <div className="grid">
            {/* -------------------------------------------------------- Description*/}

            <div className="col-12">
              {!!addDia && <div className="col-offset-2"></div>}
              <span className="flex align-items-center pr-4 font-bold text-lg " style={labelStyle}>
                <label htmlFor="input">{t("Description")}</label>
              </span>
              <InputTextarea
                {...register("description")}
                className="flex align-items-center pb-1 w-full justify-content-end"
                autoComplete="off"
                defaultValue={data?.description || "-"}
                style={{ width: "100%", height: "13rem", resize: "none" }}
                maxLength={1000}
              />
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {errors.description?.message}
              </p>{" "}
            </div>
          </div>
        </div>

      </div>
        )
      }
      
    </>
  );
};
export default GeneralTab;
