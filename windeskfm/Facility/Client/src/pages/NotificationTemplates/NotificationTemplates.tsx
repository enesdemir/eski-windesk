import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const templates = [
  {
    name: "Email Notification Template",
    to: "/notification-template/email",
  },
  {
    name: "Mobile Notification Template",
    to: "/notification-template/mobile",
  },
];

const NotificationTemplates = () => {
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();

  return (
    <div className="block-content">
      <div className="surface-ground px-4 py-8 md:px-6 lg:px-8">
        <div className="surface-ground">
          <div className="grid">
            {templates.map((template, index) => (
              <div className="col-12 lg:col-6 p-3" key={index}>
                <div
                  className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                  onClick={() => navigate(template.to)}
                >
                  <div>
                    <span className="text-900 text-xl font-medium mb-2"> {t(template.name)} </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationTemplates;
