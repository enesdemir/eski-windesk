import { t } from "i18next";
import { InputSwitch } from "primereact/inputswitch";

interface Param {
  checkedUSerConnection: any;
  setCheckedUSerConnection: any;
  checkedTimelineVisibility: any;
  setCheckedTimelineVisibility: any;
  checkedMessagePrivacy: any;
  setCheckedMessagePrivacy: any;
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
const NotificationsTab = ({
  checkedUSerConnection,
  setCheckedUSerConnection,
  checkedTimelineVisibility,
  setCheckedTimelineVisibility,
  checkedMessagePrivacy,
  setCheckedMessagePrivacy,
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
      <div className="" style={{ height: "25px" }}></div>
      <div className="ml-2">
        <div className="grid">
          <div className="col ">
            <div className=" flex justify-content-center shadow-none ">
              <InputSwitch checked={checkedUSerConnection} onChange={(e: any) => setCheckedUSerConnection(e.value)} />
            </div>

            <div className="" style={{ height: "60px" }}></div>
            <div className=" flex justify-content-center shadow-none">
              <InputSwitch
                checked={checkedTimelineVisibility}
                onChange={(e: any) => setCheckedTimelineVisibility(e.value)}
              />
            </div>
            <div className="" style={{ height: "60px" }}></div>
            <div className=" flex justify-content-center shadow-none">
              <InputSwitch checked={checkedMessagePrivacy} onChange={(e: any) => setCheckedMessagePrivacy(e.value)} />
            </div>
            <div className="" style={{ height: "25px" }}></div>
          </div>
          <div className="col-11">
            <div className="">
              <h5>{t("User Connections")}</h5>
              <div className="">{t("Everyone can see and connect to user's profile")}</div>
            </div>
            <div className="mt-5">
              <h5 className="">{t("Timeline Visibility")}</h5>
              <div className="">
                {t("Everyone can see the user's timeline. They will not have access to private or secure content")}
              </div>
            </div>
            <div className="mt-5">
              <h5>{t("Message Privacy")}</h5>
              <div className="">{t("Anyone can post a messsage on the user's timeline")}</div>
            </div>
          </div>
        </div>
        {/* ------------------------------------------------------------------Login Actions */}
        <div className="grid">
          <div className="col-10">
            <div className="text-xl font-bold mt-4" style={{ display: "flex", justifyContent: "start" }}>
              {t("Mark the actions the user should take in the next session")}
            </div>
            <div className="" style={{ height: "25px" }}></div>
            <div className=" flex align-items-center justify-content-start ">
              <InputSwitch
                {...register("isUpdPasswordEnabled")}
                checked={checkedUpdateUser}
                onChange={(e: any) => setCheckedUpdateUser(e.value)}
              />
              <label htmlFor="External User" className="ml-4   ">
                {t("Update Password")}
              </label>
            </div>
            <div className="" style={{ height: "20px" }}></div>

            <div className=" flex align-items-center justify-content-start mt-3">
              <InputSwitch
                {...register("isUpdUserLocaleEnabled")}
                checked={checkedUpdateUserLocale}
                onChange={(e: any) => setCheckedUpdateUserLocale(e.value)}
              />
              <label htmlFor="External User" className="ml-4 ">
                {t("Update User Locale")}
              </label>
            </div>
            <div className="" style={{ height: "20px" }}></div>

            <div className=" flex align-items-center justify-content-start mt-3">
              <InputSwitch
                {...register("isUpdProfileEnabled")}
                checked={checkedUpdateprofile}
                onChange={(e: any) => setCheckedUpdateProfile(e.value)}
              />
              <label htmlFor="External User" className="ml-4 ">
                {t("Update Profile")}
              </label>
            </div>
            <div className="" style={{ height: "20px" }}></div>

            <div className=" flex align-items-center justify-content-start mt-3">
              <InputSwitch
                {...register("isVerifyEmailEnabled")}
                checked={checkedVerifyEmail}
                onChange={(e: any) => setCheckedVerifyEmail(e.value)}
              />
              <label htmlFor="External User" className="ml-4 ">
                {t("Verify E-mail")}
              </label>
            </div>
            <div className="" style={{ height: "20px" }}></div>

            <div className=" flex align-items-center justify-content-start mt-3">
              <InputSwitch
                {...register("isConfigureOTPEnabled")}
                checked={checkedConfigureOTP}
                onChange={(e: any) => setCheckedConfigureOTP(e.value)}
              />
              <label htmlFor="External User" className="ml-4 ">
                {t("Configure OTP")}
              </label>
            </div>
          </div>
        </div>
        <div className="col-3"></div>
      </div>
    </>
  );
};
export default NotificationsTab;
