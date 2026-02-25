import { t } from "i18next";
import { InputSwitch } from "primereact/inputswitch";

interface Param {
  register: any;
  checkedUpdateUser: any;
  setCheckedUpdateUser: any;
  checkedUpdateUserLocale: any;
  setCheckedUpdateUserLocale: any;
  checkedUpdateprofile: any;
  setCheckedUpdateProfile: any;
  checkedVerifyEmail: any;
  setCheckedVerifyEmail: any;
  checkedConfigureOTP: any;
  setCheckedConfigureOTP: any;
}

const LoginActionsTab = ({
  register,
  checkedUpdateUser,
  setCheckedUpdateUser,
  checkedUpdateUserLocale,
  setCheckedUpdateUserLocale,
  checkedUpdateprofile,
  setCheckedUpdateProfile,
  checkedVerifyEmail,
  setCheckedVerifyEmail,
  checkedConfigureOTP,
  setCheckedConfigureOTP,
}: Param) => {
  return (
    <>
      {" "}
      <div className="" style={{ height: "75px" }}></div>
      <div className="grid">
        <div className="col-3"></div>
        <div className="col-8">
          <div className="text-xl" style={{ display: "flex", justifyContent: "start", color: "red" }}>
            {t("Mark the actions the user should take in the next session")}
          </div>
          <div className="" style={{ height: "25px" }}></div>
          <div className=" flex align-items-center justify-content-start ">
            <InputSwitch
              {...register("isUpdPasswordEnabled")}
              checked={checkedUpdateUser}
              onChange={(e: any) => setCheckedUpdateUser(e.value)}
            />
            <label htmlFor="External User" className="ml-2 font-bold">
              {t("Update Password")}
            </label>
          </div>
          <div className=" flex align-items-center justify-content-start mt-3">
            <InputSwitch
              {...register("isUpdUserLocaleEnabled")}
              checked={checkedUpdateUserLocale}
              onChange={(e: any) => setCheckedUpdateUserLocale(e.value)}
            />
            <label htmlFor="External User" className="ml-2 font-bold">
              {t("Update User Locale")}
            </label>
          </div>
          <div className=" flex align-items-center justify-content-start mt-3">
            <InputSwitch
              {...register("isUpdProfileEnabled")}
              checked={checkedUpdateprofile}
              onChange={(e: any) => setCheckedUpdateProfile(e.value)}
            />
            <label htmlFor="External User" className="ml-2 font-bold">
              {t("Update Profile")}
            </label>
          </div>
          <div className=" flex align-items-center justify-content-start mt-3">
            <InputSwitch
              {...register("isVerifyEmailEnabled")}
              checked={checkedVerifyEmail}
              onChange={(e: any) => setCheckedVerifyEmail(e.value)}
            />
            <label htmlFor="External User" className="ml-2 font-bold">
              {t("Verify E-mail")}
            </label>
          </div>
          <div className=" flex align-items-center justify-content-start mt-3">
            <InputSwitch
              {...register("isConfigureOTPEnabled")}
              checked={checkedConfigureOTP}
              onChange={(e: any) => setCheckedConfigureOTP(e.value)}
            />
            <label htmlFor="External User" className="ml-2 font-bold">
              {t("Configure OTP")}
            </label>
          </div>
        </div>
        <div className="col-3"></div>
      </div>
    </>
  );
};
export default LoginActionsTab;
