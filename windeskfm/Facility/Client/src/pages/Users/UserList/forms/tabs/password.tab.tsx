import { t } from "i18next";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import * as yup from "yup";
import { Controller } from "react-hook-form";

interface Params {
  register: any;
  password: any;
  handlePasswordChange: any;
  errors: any;
  confirmPassword: any;
  handleConfirmPasswordChange: any;
  passwordsMatch: any;
  checkedtemporary: any;
  handleCheckboxChangeTemporary: any;
  editDia: any;
  checkedlogoutall: any;
  handleCheckboxChangeLogoutAll: any;
  addDia: any;
  control: any;
}

const PasswordTab = ({
  register,
  addDia,
  password,
  handlePasswordChange,
  errors,
  confirmPassword,
  handleConfirmPasswordChange,
  passwordsMatch,
  checkedtemporary,
  handleCheckboxChangeTemporary,
  editDia,
  checkedlogoutall,
  handleCheckboxChangeLogoutAll,
  control,
}: Params) => {

  return (
    <>
      <div className="grid">
        <div className="col-3 ">
          {" "}
          {/* <Button className="mb-4 absolute bottom-0" label={t("Impersonete")}></Button> */}
        </div>{" "}
        {/* left column */}
        <div className="col-12 lg:col-6 ">
          <div className="justify-content-center">
            <div style={{ height: "100px" }}></div>
            <span className="flex align-items-center pr-4 w-4 font-bold">
              <label className="flex align-items-center pr-4 font-bold text-lg " htmlFor="Password">
                {t("Password")}{" "}
              </label>
            </span>
            <Controller
              name="newPassword"
              control={control} // control prop from useForm()
              render={({ field }) => (
                <InputText
                  {...field}
                  //toggleMask
                  id="editUserPassword"
                  type="password"
                  onChange={(e) => {
                    field.onChange(e); // Use e instead of value
                    handlePasswordChange(e);
                  }}
                  className="flex align-items-center required w-full"
                />
              )}
            />
            <p className="flex justify-content-start" style={{ color: "red" }}>
              {errors.newPassword?.message}
            </p>
            <span className="flex align-items-center pr-4  w-full font-bold ">
              <label className="flex align-items-center pr-4 font-bold text-lg " htmlFor="editUserPConfirm">
                {" "}
                {t("Confirm Password")}
              </label>
            </span>

            <Controller
              name="confirmPassword"
              control={control} // control prop from useForm()
              render={({ field }) => (
                <InputText
                  {...field}
                  id="confirmPassword"
                  type="password"
                  onChange={(e) => {
                    field.onChange(e); // Use e instead of value
                    handleConfirmPasswordChange(e);
                  }}
                  className="flex align-items-center required w-full"
                />
              )}
            />
            {!passwordsMatch && (
              <p className="flex justify-content-start" style={{ color: "red" }}>
                {t("Passwords do not match")}
              </p>
            )}
            <div className=" flex ">
              <div className="p-inputgroup">
                <span className="flex align-items-center   "></span>
                <Checkbox
                  checked={checkedtemporary}
                  onChange={handleCheckboxChangeTemporary as (e: any) => void}
                  className="mr-2 pt-3"
                />
                <label htmlFor="Temporary" className="ml-2 font-bold pt-3">
                  {t("Temporary")}
                </label>
              </div>
            </div>
            <div className="flex justify-content-start align-content-start shadow-none">
              <label htmlFor="" className="col-fixed" style={{ width: "100px" }}></label>
            </div>
            {!!editDia && (
              <>
                <div className=" flex ">
                  <div className="p-inputgroup">
                    <span className="flex align-items-center "></span>
                    <Checkbox
                      checked={checkedlogoutall}
                      onChange={handleCheckboxChangeLogoutAll as (e: any) => void}
                      className="mr-2"
                    />
                    <label htmlFor="Logout All Sessions" className="ml-2 font-bold">
                      {t("Logout All Sessions")}
                    </label>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="col-12 lg:col-6"> </div> {/* right column */}
      </div>
      <div className="" style={{ height: "100px" }}></div>
    </>
  );
};
export default PasswordTab;
