import { Document, PDFViewer, Page, StyleSheet, Text, View, Font } from "@react-pdf/renderer";
import React from "react";
import { useTranslation } from "react-i18next";

// Create styles

export const TaskDocument = ({ task }: any) => {
  const styles = StyleSheet.create({
    title: {
      fontWeight: "bold",
    },
    page: {
      margin: 10,
      padding: 10,
    },
    section: {
      margin: 10,
      padding: 10,
      flexDirection: "row",
      flexWrap: "wrap",
    },
    headRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 10,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
    },
    description: {
      width: "50%",
      fontSize: "12px",
    },
    headTitle: {
      width: "100%",
    },
    xyz: {
      width: "50%",
      fontSize: "12px",

    },
    headText: {
      fontFamily: "Helvetica-Bold",
    },
    subTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: "12px",
    },
  });

  const { t } = useTranslation(["common"]);

  return (
    <Document>
      {console.log(task.task, "task task ")}
      <Page size="A4" style={styles.page}>
        <View style={styles.headRow}>
          <Text style={styles.headTitle}>
            <Text style={styles.headText}>{t("Work Order No:")}</Text>
            {task.task.name}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.description}>
            <Text style={styles.subTitle}>Is Emri Sahibi:</Text>
            {task.task.name}
          </Text>

          <Text style={styles.xyz}>
          <Text style={styles.subTitle}>Talep Durumu:</Text>
            {task.task.name}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.description}>
            <Text style={styles.subTitle}>İş Emri Sahibi:</Text>
            {task.task.name}
          </Text>

          <Text style={styles.xyz}>
          <Text style={styles.subTitle}>Talep Durumu:</Text>
            {task.task.name}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.description}>
            <Text style={styles.subTitle}>İş Emri Sahibi:</Text>
            {task.task.name}
          </Text>

          <Text style={styles.xyz}>
          <Text style={styles.subTitle}>Talep Durumu:</Text>
            {task.task.name}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.description}>
            <Text style={styles.subTitle}>İş Emri Sahibi:</Text>
            {task.task.name}
          </Text>

          <Text style={styles.xyz}>
          <Text style={styles.subTitle}>Talep Durumu:</Text>
            {task.task.name}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.description}>
            <Text style={styles.subTitle}>İş Emri Sahibi:</Text>
            {task.task.name}
          </Text>

          <Text style={styles.xyz}>
          <Text style={styles.subTitle}>Talep Durumu:</Text>
            {task.task.name}
          </Text>
        </View>

        <View style={styles.section}>
          <Text>History</Text>
          {task.history.map((h: any) => (
            <Text>
              {h.state.name} - {h.state.stateStatu} - {h.state.stateDate}
            </Text>
          ))}
        </View>
      </Page>
    </Document>
  );
};

// Create Document Component
const PDF = ({ children }: any) => (
  <PDFViewer width={"100%"} height={"100%"} showToolbar={false}>
    {children}
  </PDFViewer>
);

export default React.memo(PDF);
