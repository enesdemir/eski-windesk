import { useTranslation } from "react-i18next";

export const useFeaturesData = () => {
  const { t } = useTranslation();
  const features = [
    {
      icon: "pi-chart-bar",
      title: t("Strategic Management Panel"),
      description: t("Corporate performance monitoring and analysis Reports and indicators for data-driven decisions"),
      to: "/strategic-management-panel",
      // to:"https://neodash.graphapp.io/?share&type=url&id=https%3A%2F%2Fgist.githubusercontent.com%2Fnielsdejong%2Fec7f9012c67b76cab1d29cc5c7be356d%2Fraw%2F624ab00d4bfd9a3c01412a5b4018f86aaa96ec48%2Frisk-registry.json&dashboardDatabase=neo4j&credentials=neo4j%2Bs%3A%2F%2Frisk%3Arisk%40neo4j%3Aacb5b6ae.databases.neo4j.io%3A7687",
      extra_to: "https://neodash.graphapp.io/?share&type=url&id=https%3A%2F%2Fgist.githubusercontent.com%2Fnielsdejong%2Fec7f9012c67b76cab1d29cc5c7be356d%2Fraw%2F624ab00d4bfd9a3c01412a5b4018f86aaa96ec48%2Frisk-registry.json&dashboardDatabase=neo4j&credentials=neo4j%2Bs%3A%2F%2Frisk%3Arisk%40neo4j%3Aacb5b6ae.databases.neo4j.io%3A7687"
    },
    {
      icon: "pi-eye",
      title: t("Operations Center"),
      description: t("Real-Time Holistic Monitoring and Alarm Management"),
      to: "/operations-center",
      // to: "https://retail.smplrspace.io/fm/maintenance/priority"
    },
    {
      icon: "pi-box",
      title: t("Asset and Resource Management"),
      description: t("Asset, Area, Personnel, Material Data-Driven Monitoring"),
      to: "/asset-resources-management-panel",
      // to:"https://neodash.graphapp.io/?share&type=file&id=https%3A%2F%2Fgist.githubusercontent.com%2Fnielsdejong%2F402efdcc86cbdac6805fb24b17938b1a%2Fraw%2F39453a13c05f98c08c261384c4febb309325c05b%2Fbom-english.json&dashboardDatabase=neo4j&credentials=neo4j%2Bs%3A%2F%2Fbom%3Abom%40neo4j%3Aacb5b6ae.databases.neo4j.io%3A7687",
      extra_to: "http://neoconverse.graphapp.io/"
    },
    {
      icon: "pi-wrench",
      title: t("Maintenance and Repair Services"),
      description: t("Planned and reactive maintenance processes"),
      to: "/maintenance-performance",
    },
    {
      icon: "pi-info-circle",
      title: t("Help Desk"),
      description: t("Next-Generation Communication Center for Users"),
      to: "/help-desk-dashboard",
    },
    {
      icon: "pi-heart",
      title: t("Support Services"),
      description: t("Data-Driven Monitoring in Cleaning-Security-Assistant Services"),
      to: "/support-performance",
    },
  ];

  return features;
};
