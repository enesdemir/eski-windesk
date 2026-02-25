import { useTranslation } from "react-i18next";
import { InputSwitch } from "primereact/inputswitch";
import { TabView, TabPanel } from "primereact/tabview";
import { MultiSelect } from "primereact/multiselect";

interface AlarmSettings {
  min: {
    email: boolean;
    sms: boolean;
    notification: boolean;
    emailUserUids: any[];
    smsUserUids: any[];
    notificationUserUids: any[];
  };
  critic: {
    email: boolean;
    sms: boolean;
    notification: boolean;
    emailUserUids: any[];
    smsUserUids: any[];
    notificationUserUids: any[];
  };
  max: {
    email: boolean;
    sms: boolean;
    notification: boolean;
    emailUserUids: any[];
    smsUserUids: any[];
    notificationUserUids: any[];
  };
}

interface ThresholdRow {
  id: number;
  uid?: string;
  warehouse?: any;
  materialType?: string;
  material?: any;
  min?: string;
  max?: string;
  critic?: string;
  alarm?: boolean;
}

interface AlarmSettingsContentProps {
  selectedRowForAlarm: ThresholdRow;
  setSelectedRowForAlarm: React.Dispatch<React.SetStateAction<ThresholdRow | null>>;
  alarmSettings: AlarmSettings;
  setAlarmSettings: React.Dispatch<React.SetStateAction<AlarmSettings>>;
  availableUsers: any[];
  usersLoading?: boolean;
}

export default function AlarmSettingsContent({
  selectedRowForAlarm,
  setSelectedRowForAlarm,
  alarmSettings,
  setAlarmSettings,
  availableUsers,
  usersLoading = false,
}: AlarmSettingsContentProps) {
  const { t } = useTranslation(["common"]);

  return (
    <div className="p-fluid">
      <div className="field mb-4">
        <div className="text-900 font-medium">
          {selectedRowForAlarm.warehouse?.name || "-"} / {selectedRowForAlarm.material?.name || "-"} ({t("Min")}:{" "}
          {selectedRowForAlarm.min || "-"}, {t("Critical")}: {selectedRowForAlarm.critic || "-"}, {t("Max")}:{" "}
          {selectedRowForAlarm.max || "-"})
        </div>
      </div>

      <div className="field">
        <TabView>
            <TabPanel header={t("Minimum Alarm")}>
              <div className="p-fluid">
                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="min-email">{t("Email")}</label>
                    <InputSwitch
                      id="min-email"
                      checked={alarmSettings.min.email}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, email: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.min.email && (
                    <MultiSelect
                      value={alarmSettings.min.emailUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, emailUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="min-sms">{t("SMS")}</label>
                    <InputSwitch
                      id="min-sms"
                      checked={alarmSettings.min.sms}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, sms: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.min.sms && (
                    <MultiSelect
                      value={alarmSettings.min.smsUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, smsUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="min-notification">{t("Notification")}</label>
                    <InputSwitch
                      id="min-notification"
                      checked={alarmSettings.min.notification}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, notification: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.min.notification && (
                    <MultiSelect
                      value={alarmSettings.min.notificationUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          min: { ...alarmSettings.min, notificationUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>
              </div>
            </TabPanel>

            <TabPanel header={t("Critic Alarm")}>
              <div className="p-fluid">
                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="critic-email">{t("Email")}</label>
                    <InputSwitch
                      id="critic-email"
                      checked={alarmSettings.critic.email}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, email: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.critic.email && (
                    <MultiSelect
                      value={alarmSettings.critic.emailUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, emailUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="critic-sms">{t("SMS")}</label>
                    <InputSwitch
                      id="critic-sms"
                      checked={alarmSettings.critic.sms}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, sms: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.critic.sms && (
                    <MultiSelect
                      value={alarmSettings.critic.smsUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, smsUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="critic-notification">{t("Notification")}</label>
                    <InputSwitch
                      id="critic-notification"
                      checked={alarmSettings.critic.notification}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, notification: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.critic.notification && (
                    <MultiSelect
                      value={alarmSettings.critic.notificationUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          critic: { ...alarmSettings.critic, notificationUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>
              </div>
            </TabPanel>

            <TabPanel header={t("Maximum Alarm")}>
              <div className="p-fluid">
                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="max-email">{t("Email")}</label>
                    <InputSwitch
                      id="max-email"
                      checked={alarmSettings.max.email}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, email: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.max.email && (
                    <MultiSelect
                      value={alarmSettings.max.emailUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, emailUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field mb-3">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="max-sms">{t("SMS")}</label>
                    <InputSwitch
                      id="max-sms"
                      checked={alarmSettings.max.sms}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, sms: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.max.sms && (
                    <MultiSelect
                      value={alarmSettings.max.smsUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, smsUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>

                <div className="field">
                  <div className="flex align-items-center justify-content-between mb-2">
                    <label htmlFor="max-notification">{t("Notification")}</label>
                    <InputSwitch
                      id="max-notification"
                      checked={alarmSettings.max.notification}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, notification: e.value ?? false },
                        })
                      }
                    />
                  </div>
                  {alarmSettings.max.notification && (
                    <MultiSelect
                      value={alarmSettings.max.notificationUserUids}
                      options={availableUsers.map((user) => ({
                        label: `${user.firstName} ${user.lastName}`,
                        value: user.referenceId,
                      }))}
                      onChange={(e) =>
                        setAlarmSettings({
                          ...alarmSettings,
                          max: { ...alarmSettings.max, notificationUserUids: e.value },
                        })
                      }
                      optionLabel="label"
                      optionValue="value"
                      placeholder={t("Select Users")}
                      className="w-full"
                      display="chip"
                      filter
                      disabled={usersLoading}
                    />
                  )}
                </div>
              </div>
            </TabPanel>
          </TabView>
        </div>
    </div>
  );
}
