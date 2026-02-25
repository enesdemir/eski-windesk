import org.testng.annotations.Test;

import static io.restassured.RestAssured.given;

public class ApiKeyTesting {
    @Test
    public void apiKeyTest(){
        given()
                .header("Authorization","Bearer eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJyWHlXNldXZEk5UUt1Q25hcWJzcn" +
                        "VWeG8zZ0xJa2R6TWd0ZlNIeVpybWIwIn0.eyJleHAiOjE2ODU2ODg4NzIsImlhdCI6MTY4NDgyNDg3MiwiYXV0aF90aW1lIjox" +
                        "Njg0ODI0ODcyLCJqdGkiOiI3MTNlN2MxNS0wYmI1LTRkNjYtOTcwOS1jZGQ0NmIxNDUwOTAiLCJpc3MiOiJodHRwOi8vMTcyLj" +
                        "MwLjk5LjEyMTo4MDgwL2F1dGgvcmVhbG1zL0lGTSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiaWZtX2ZhY2lsaXR5X2Nsa" +
                        "WVudCIsImFjY291bnQiXSwic3ViIjoiNGFkY2NhODYtMzk4MS00MDE2LTk0MjEtMmJhYWVhY2M1MThmIiwidHlwIjoiQmVhcm" +
                        "VyIiwiYXpwIjoiZnJvbnQiLCJub25jZSI6IjY0ZDgxZjgzLTRmMzEtNDU3Ny04ODNhLWNkYTFmMGExNzgyZiIsInNlc3Npb25fc3" +
                        "RhdGUiOiJhY2YxNTdmMy0zMGY0LTQzNDEtOGRmNy0wNTZjZDMzYTMwNmMiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpb" +
                        "IioiLCJodHRwOi8vMTAuMjUwLjIuODU6OTAwMCJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsiYWRtaW5fcm9sZSIsIm9mZmxpbm" +
                        "VfYWNjZXNzIiwidW1hX2F1dGhvcml6YXRpb24iLCJkZWZhdWx0LXJvbGVzLWlmbSJdfSwicmVzb3VyY2VfYWNjZXNzIjp7InJlYWxt" +
                        "LW1hbmFnZW1lbnQiOnsicm9sZXMiOlsidmlldy1yZWFsbSIsInZpZXctaWRlbnRpdHktcHJvdmlkZXJzIiwibWFuYWdlLWlkZW50aXR5LXB" +
                        "yb3ZpZGVycyIsImltcGVyc29uYXRpb24iLCJyZWFsbS1hZG1pbiIsImNyZWF0ZS1jbGllbnQiLCJtYW5hZ2UtdXNlcnMiLCJxdWVyeS1y" +
                        "ZWFsbXMiLCJ2aWV3LWF1dGhvcml6YXRpb24iLCJxdWVyeS1jbGllbnRzIiwicXVlcnktdXNlcnMiLCJtYW5hZ2UtZXZlbnRzIiwibWFuYW" +
                        "dlLXJlYWxtIiwidmlldy1ldmVudHMiLCJ2aWV3LXVzZXJzIiwidmlldy1jbGllbnRzIiwibWFuYWdlLWF1dGhvcml6YXRpb24iLCJtYW5h" +
                        "Z2UtY2xpZW50cyIsInF1ZXJ5LWdyb3VwcyJdfSwiaWZtX2ZhY2lsaXR5X2NsaWVudCI6eyJyb2xlcyI6WyJqb2ludHNwYWNlX3VwZGF0ZSIs" +
                        "InN5c3RlbV9jcmVhdGUiLCJ1c2VyX2RlbGV0ZSIsImpvaW50c3BhY2VfdmlldyIsInVzZXJfdXBkYXRlIiwidmlld19zYXAiLCJjb250YWN0X3" +
                        "VwZGF0ZSIsInpvbmVfY3JlYXRlIiwiY29tcG9uZW50X3ZpZXciLCJ6b25lX2V4cG9ydCIsInN5c3RlbV9leHBvcnQiLCJncm91cF92aWV3Iiwid" +
                        "29ya3NwYWNlX21hbmFnZXIiLCJqb2ludHNwYWNlX2RlbGV0ZSIsImNvbnRhY3RfZGVsZXRlIiwiem9uZV92aWV3Iiwid29ya3NwYWNlX3ZpZXci" +
                        "LCJncm91cF9kZWxldGUiLCJ1c2VyX3ZpZXciLCJ0eXBlX2RlbGV0ZSIsImZhY2lsaXR5X2NsaWVudF9yb2xlX2FkbWluIiwiY29tcG9uZW50X2Ny" +
                        "ZWF0ZSIsInN0cnVjdHVyZV91cGRhdGUiLCJzYXBfcG9zdCIsIndvcmtzcGFjZV9jcmVhdGUiLCJjb21wb25lbnRfZXhwb3J0IiwiY2xhc3NpZmlj" +
                        "YXRpb25fZGVsZXRlIiwic3lzdGVtX3ZpZXciLCJzeXN0ZW1fZGVsZXRlIiwic3RydWN0dXJlX3ZpZXciLCJjb21wb25lbnRfdXBkYXRlIiwid29ya3" +
                        "NwYWNlX2FkbWluIiwiY3JlYXRlX3NhcCIsInpvbmVfdXBkYXRlIiwiam9pbnRzcGFjZV9leHBvcnQiLCJmYWNpbGl0eV9jbGllbnRfcm9sZV91c2Vy" +
                        "Iiwicm9sZV92aWV3IiwiY29udGFjdF9jcmVhdGUiLCJjb250YWN0X3ZpZXciLCJ3b3Jrc3BhY2VfdXNlcl9hZG1pbiIsImpvaW50c3BhY2VfY3JlYXRlI" +
                        "iwic3RydWN0dXJlX2RlbGV0ZSIsImNsYXNzaWZpY2F0aW9uX3ZpZXciLCJ0eXBlX2NyZWF0ZSIsIndvcmtzcGFjZV91cGRhdGUiLCJ3b3Jrc3BhY2VfZGV" +
                        "sZXRlIiwiY29udGFjdF9leGNlbF9leHBvcnQiLCJ0eXBlX3VwZGF0ZSIsInl5c19jcmVhdGUiLCJzdHJ1Y3R1cmVfZXhwb3J0IiwiY2xhc3NpZmljYXRpb25" +
                        "fdXBkYXRlIiwidW1hX3Byb3RlY3Rpb24iLCJzdHJ1Y3R1cmVfY3JlYXRlIiwiZ3JvdXBfdXBkYXRlIiwidXNlcl9jcmVhdGUiLCJ0eXBlX2V4cG9ydCIsIm" +
                        "NvbXBvbmVudF9kZWxldGUiLCJ6b25lX2RlbGV0ZSIsImdyb3VwX2NyZWF0ZSIsInN0cnVjdHVyZS1hc3NldC12aWV3IiwiZGVsZXRlX3NhcCIsInl5c192a" +
                        "WV3Iiwic3lzdGVtX3VwZGF0ZSIsImNsYXNzaWZpY2F0aW9uX2NyZWF0ZSIsInR5cGVfdmlldyJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWN" +
                        "jb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50IiwibWFuYWdlLWFjY291bnQtbGlua3MiLCJkZWxldGUtYWNjb3VudCIsIm1hbmFn" +
                        "ZS1jb25zZW50Iiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJvcGVuaWQgcHJvZmlsZSBlbWFpbCIsInNpZCI6ImFjZjE1N2YzLTMwZjQtNDM0MS04" +
                        "ZGY3LTA1NmNkMzNhMzA2YyIsImVtYWlsX3ZlcmlmaWVkIjpmYWxzZSwibmFtZSI6IsSwc21ldCBBdGFtZXIgQXRhbGF5IiwicHJlZmVycmVkX3VzZXJu" +
                        "YW1lIjoidXNlcjEiLCJnaXZlbl9uYW1lIjoixLBzbWV0IEF0YW1lciIsImxvY2FsZSI6InRyIiwiZmFtaWx5X25hbWUiOiJBdGFsYXkiLCJlbWFpbCI6" +
                        "ImF0YW1lci5hdGFsYXlAc2lnbnVtdHRlLmNvbSJ9.jMEswE8Vn2b_ZBYB0ll0228UYFQG2bdlC_FiQhHc2zQOtr6nyilZG_BerE-8eRsySfSuPQuzPaWD" +
                        "wz2nUQtZxNSXoMYk64IrxM-aMTyFGf45ypTMSzV7g527yMQdEz86Ni0I3wtohvDfR4j2I7ZjdDp9tUvpRjoO89evpqWtDvhziA042WJ-I8QWIlbaGRS0" +
                        "gvrarcjM7QVcUegsYxfXAp8r7BxR3-IsuSPzws1fnmC8j1wf_MzU3HJlTAZ9t3WaGnwAgfLV860Bq2WhktOqCjlx3fSjnsCMvKKcOouj-xbghz7nGne2n" +
                        "GslFPEh796sQd7AG2cj5ceZt66QvA10Xw")

                .when()
                .get("http://localhost:3010/structures")

                .then()
                .log().body()
                .statusCode(200);
    }
}
