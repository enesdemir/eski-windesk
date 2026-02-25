import { useMemo, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import { t } from "i18next";

const pods: any = [
  {
    metadata: {
      name: "announcement-api-89cf6b77b-mmbbt",
      generateName: "announcement-api-89cf6b77b-",
      namespace: "application",
      uid: "4a538d82-90a6-4036-b69c-15fa4bda1cb1",
      resourceVersion: "239933410",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "announcement-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "announcement-api-7",
        "pod-template-hash": "89cf6b77b",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "712fafc49af8b6a6e72cfe2a43b863e3eab5d90605ab44e64673255a244351f2",
        "cni.projectcalico.org/podIP": "10.42.177.253/32",
        "cni.projectcalico.org/podIPs": "10.42.177.253/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "announcement-api-89cf6b77b",
          uid: "4fd42bfa-aecb-45c5-9f44-0e8cbf19da88",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"4fd42bfa-aecb-45c5-9f44-0e8cbf19da88"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"announcement-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:34Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:51:03Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.253"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-sqq45",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "announcement-api",
          image: "imgrepo.windeskfm.com/announcement-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "announcement-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-sqq45",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "announcement-api",
      serviceAccount: "announcement-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.253",
      podIPs: [
        {
          ip: "10.42.177.253",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "announcement-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:26Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/announcement-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/announcement-api/2.5.0-master-cmms@sha256:be65c6152831d6d566b6e0bceffeeefaad7c4481c0d116dc087975cb7e00ee00",
          containerID: "containerd://9ac2a24fb38f24dcd5a0aed948fd4912ee0e8de9a04c31937dd7cc16e4d79f68",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "asset-api-98b7c8d47-g5hzz",
      generateName: "asset-api-98b7c8d47-",
      namespace: "application",
      uid: "4cf1b599-c978-43b7-8dad-6742e2b748d0",
      resourceVersion: "239933342",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "asset-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "asset-api-3",
        "pod-template-hash": "98b7c8d47",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "34611363285b5ebc454a1a9e51dea63616fa968d41b83dbce07c6b876d2e6a15",
        "cni.projectcalico.org/podIP": "10.42.177.216/32",
        "cni.projectcalico.org/podIPs": "10.42.177.216/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "asset-api-98b7c8d47",
          uid: "78b303ac-aa47-4360-b10a-73850becb09e",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"78b303ac-aa47-4360-b10a-73850becb09e"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"asset-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:50:58Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.216"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-9xs2b",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "asset-api",
          image: "imgrepo.windeskfm.com/asset-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "asset-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-9xs2b",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "asset-api",
      serviceAccount: "asset-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:58Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:58Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.216",
      podIPs: [
        {
          ip: "10.42.177.216",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "asset-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:23Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/asset-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/asset-api/2.5.0-master-cmms@sha256:eb097904a6ee3f51e63104c6bc06e7f176110a7558eff0436dc794f8e395b6d7",
          containerID: "containerd://8677cf1d9c662cfe3ffaaf03f9ad8696f6e56467d84694c5db5ad68c40197edb",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "clickhouseexport-api-74c5c44548-5k6m9",
      generateName: "clickhouseexport-api-74c5c44548-",
      namespace: "application",
      uid: "1bcdf110-f5e4-4072-8e99-ea1daa4ccb55",
      resourceVersion: "212679656",
      creationTimestamp: "2025-06-17T09:31:02Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "clickhouseexport-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "clickhouseexport-api-7",
        "pod-template-hash": "74c5c44548",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "fa0e4bb069e085cb6315d397f10e5d8ee73e2221e4ea50264ea14452f81a4d64",
        "cni.projectcalico.org/podIP": "10.42.234.41/32",
        "cni.projectcalico.org/podIPs": "10.42.234.41/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "clickhouseexport-api-74c5c44548",
          uid: "cf3b26a4-e967-4873-9687-481c5cdded18",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-06-17T09:31:02Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"cf3b26a4-e967-4873-9687-481c5cdded18"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"clickhouseexport-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-06-17T09:31:03Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-06-17T09:31:41Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.41"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-qvd92",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "clickhouseexport-api",
          image: "imgrepo.windeskfm.com/clickhouseexport-api/clickhouse-export:v1.0.6",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "clickhouseexport-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-qvd92",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "clickhouseexport-api",
      serviceAccount: "clickhouseexport-api",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-06-17T09:31:02Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-06-17T09:31:41Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-06-17T09:31:41Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-06-17T09:31:02Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.41",
      podIPs: [
        {
          ip: "10.42.234.41",
        },
      ],
      startTime: "2025-06-17T09:31:02Z",
      containerStatuses: [
        {
          name: "clickhouseexport-api",
          state: {
            running: {
              startedAt: "2025-06-17T09:31:07Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/clickhouseexport-api/clickhouse-export:v1.0.6",
          imageID:
            "imgrepo.windeskfm.com/clickhouseexport-api/clickhouse-export@sha256:33db344dd6e7aa73391dd3991dd45e591026cbb0fea80fb1707f8d163730dda0",
          containerID: "containerd://812386e85bafa585de19a1be7f702bfbd724d4aa1ccd6e95a3016331e3e8955c",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "employee-api-795fd6b5ff-9hpnh",
      generateName: "employee-api-795fd6b5ff-",
      namespace: "application",
      uid: "b09c195d-5669-4b34-885e-2d62efc004dc",
      resourceVersion: "239932307",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "employee-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "employee-api-3",
        "pod-template-hash": "795fd6b5ff",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "69818ab86b89d3106c5eaeafaaae79160b68033f852989b933af95a0042281d7",
        "cni.projectcalico.org/podIP": "10.42.234.62/32",
        "cni.projectcalico.org/podIPs": "10.42.234.62/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "employee-api-795fd6b5ff",
          uid: "9b5144ec-8e97-46f1-8b3a-2d664701a1a2",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"9b5144ec-8e97-46f1-8b3a-2d664701a1a2"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"employee-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:49:08Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.62"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-xxfsr",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "employee-api",
          image: "imgrepo.windeskfm.com/employee-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "employee-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-xxfsr",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3020,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3020,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "employee-api",
      serviceAccount: "employee-api",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:49:08Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:49:08Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.62",
      podIPs: [
        {
          ip: "10.42.234.62",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "employee-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:48:35Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/employee-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/employee-api/2.5.0-master-cmms@sha256:87d1ce40c735ec61c642409f57ffb3326bf71b508a2f84cce0890b44861ce8ae",
          containerID: "containerd://b78a8ca2b2705e1345c7fe24e8314af1c570ea51b9359b8dd69d82d15a9c5bc3",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "etl-api-5f95fdd454-2mg22",
      generateName: "etl-api-5f95fdd454-",
      namespace: "application",
      uid: "a6b6e4a3-1097-4ed1-a64a-61148e5b5634",
      resourceVersion: "240644695",
      creationTimestamp: "2025-07-22T07:35:04Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "etl-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "etl-api-1",
        "pod-template-hash": "5f95fdd454",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "46cae6fdffbe451c652831677fd25c8ada071d3b6d15f21f9da59d122133be4a",
        "cni.projectcalico.org/podIP": "10.42.177.241/32",
        "cni.projectcalico.org/podIPs": "10.42.177.241/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "etl-api-5f95fdd454",
          uid: "a4388a83-42d3-42e4-90e1-d16d1d589f3c",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-22T07:35:04Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"a4388a83-42d3-42e4-90e1-d16d1d589f3c"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"etl-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                  "f:volumeMounts": {
                    ".": {},
                    'k:{"mountPath":"/code/configs"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                    },
                    'k:{"mountPath":"/code/logs"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                    },
                  },
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:initContainers": {
                ".": {},
                'k:{"name":"copy-configs"}': {
                  ".": {},
                  "f:command": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:name": {},
                  "f:resources": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                  "f:volumeMounts": {
                    ".": {},
                    'k:{"mountPath":"/mnt/configs"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                    },
                  },
                },
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
              "f:volumes": {
                ".": {},
                'k:{"name":"etl-configs-volume"}': {
                  ".": {},
                  "f:name": {},
                  "f:persistentVolumeClaim": {
                    ".": {},
                    "f:claimName": {},
                  },
                },
                'k:{"name":"etl-logs-volume"}': {
                  ".": {},
                  "f:emptyDir": {},
                  "f:name": {},
                },
              },
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-22T07:35:20Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-29T12:50:26Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:message": {},
                  "f:reason": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:message": {},
                  "f:reason": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:initContainerStatuses": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.241"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "etl-logs-volume",
          emptyDir: {},
        },
        {
          name: "etl-configs-volume",
          persistentVolumeClaim: {
            claimName: "etl-configs-pvc-2",
          },
        },
        {
          name: "kube-api-access-d9dkf",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      initContainers: [
        {
          name: "copy-configs",
          image: "imgrepo.windeskfm.com/etl-api/test:v17",
          command: [
            "sh",
            "-c",
            "if [ ! -f /mnt/configs/.initialized ]; then cp -a /code/configs/. /mnt/configs/ && touch /mnt/configs/.initialized; else echo 'Already initialized, skipping copy'; fi",
          ],
          resources: {},
          volumeMounts: [
            {
              name: "etl-configs-volume",
              mountPath: "/mnt/configs",
            },
            {
              name: "kube-api-access-d9dkf",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
        },
      ],
      containers: [
        {
          name: "etl-api",
          image: "imgrepo.windeskfm.com/etl-api/test:v17",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "etl-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "etl-logs-volume",
              mountPath: "/code/logs",
            },
            {
              name: "etl-configs-volume",
              mountPath: "/code/configs",
            },
            {
              name: "kube-api-access-d9dkf",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "etl-api",
      serviceAccount: "etl-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T07:35:36Z",
        },
        {
          type: "Ready",
          status: "False",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-29T12:50:15Z",
          reason: "ContainersNotReady",
          message: "containers with unready status: [etl-api]",
        },
        {
          type: "ContainersReady",
          status: "False",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-29T12:50:15Z",
          reason: "ContainersNotReady",
          message: "containers with unready status: [etl-api]",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T07:35:04Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.241",
      podIPs: [
        {
          ip: "10.42.177.241",
        },
      ],
      startTime: "2025-07-22T07:35:04Z",
      initContainerStatuses: [
        {
          name: "copy-configs",
          state: {
            terminated: {
              exitCode: 0,
              reason: "Completed",
              startedAt: "2025-07-22T07:35:34Z",
              finishedAt: "2025-07-22T07:35:34Z",
              containerID: "containerd://cb3bec857c14aaea6963e4e4763d4588b41210cd4e023786ebbe69029ef66a82",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/etl-api/test:v17",
          imageID:
            "imgrepo.windeskfm.com/etl-api/test@sha256:12d8b4af341b4441526f3f9fb85bf8dc4ac9a9add47bd09746fe9bbb0e4bf17e",
          containerID: "containerd://cb3bec857c14aaea6963e4e4763d4588b41210cd4e023786ebbe69029ef66a82",
          started: false,
        },
      ],
      containerStatuses: [
        {
          name: "etl-api",
          state: {
            waiting: {
              reason: "CrashLoopBackOff",
              message:
                "back-off 5m0s restarting failed container=etl-api pod=etl-api-5f95fdd454-2mg22_application(a6b6e4a3-1097-4ed1-a64a-61148e5b5634)",
            },
          },
          lastState: {
            terminated: {
              exitCode: 2,
              reason: "Error",
              startedAt: "2025-07-29T12:50:03Z",
              finishedAt: "2025-07-29T12:50:14Z",
              containerID: "containerd://37936cb62db70882d9efd835e27734d9dacab057fab40eeb5f6a5ec1f55bdf3c",
            },
          },
          ready: false,
          restartCount: 1972,
          image: "imgrepo.windeskfm.com/etl-api/test:v17",
          imageID:
            "imgrepo.windeskfm.com/etl-api/test@sha256:12d8b4af341b4441526f3f9fb85bf8dc4ac9a9add47bd09746fe9bbb0e4bf17e",
          containerID: "containerd://37936cb62db70882d9efd835e27734d9dacab057fab40eeb5f6a5ec1f55bdf3c",
          started: false,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "etl-ui-89d4bbbd7-bblk6",
      generateName: "etl-ui-89d4bbbd7-",
      namespace: "application",
      uid: "9d4e9108-7725-4a55-88d0-70c0dd52a597",
      resourceVersion: "235597712",
      creationTimestamp: "2025-07-22T06:22:27Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "etl-ui",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "etl-ui-1",
        "pod-template-hash": "89d4bbbd7",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "2864507bfa65bf5ee7ed23e94e2140687426c6ecc7d13dd713104971f57495b6",
        "cni.projectcalico.org/podIP": "10.42.234.4/32",
        "cni.projectcalico.org/podIPs": "10.42.234.4/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "etl-ui-89d4bbbd7",
          uid: "0215fe86-60b2-4b7b-9a60-1a27118dc948",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-22T06:22:27Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"0215fe86-60b2-4b7b-9a60-1a27118dc948"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"etl-ui"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-22T06:22:28Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-22T06:23:05Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.4"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-cbtmt",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "etl-ui",
          image: "imgrepo.windeskfm.com/etl-ui/test:v20",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "etl-ui-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-cbtmt",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "etl-ui",
      serviceAccount: "etl-ui",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T06:22:27Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T06:23:05Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T06:23:05Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-22T06:22:27Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.4",
      podIPs: [
        {
          ip: "10.42.234.4",
        },
      ],
      startTime: "2025-07-22T06:22:27Z",
      containerStatuses: [
        {
          name: "etl-ui",
          state: {
            running: {
              startedAt: "2025-07-22T06:23:05Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/etl-ui/test:v20",
          imageID:
            "imgrepo.windeskfm.com/etl-ui/test@sha256:073e91882b8949c3c7a53ae2e55cb506b5933934cc40b5be5feea325b2549836",
          containerID: "containerd://da06446e4c048ccfd92f6704863df858319abf718c372567a74e67e598c5a7af",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "facility-api-69464cfb95-8xjsp",
      generateName: "facility-api-69464cfb95-",
      namespace: "application",
      uid: "d38ec407-8280-4fa5-b700-09fb17c6ca3d",
      resourceVersion: "239933391",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "facility-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "facility-api-4",
        "pod-template-hash": "69464cfb95",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "8495d1df502634d542efdcfb86a0bf6b6414b7dedc065941dca8055a98b25ae1",
        "cni.projectcalico.org/podIP": "10.42.177.211/32",
        "cni.projectcalico.org/podIPs": "10.42.177.211/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "facility-api-69464cfb95",
          uid: "118abf79-5439-4182-bc52-1f1d2839c852",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"118abf79-5439-4182-bc52-1f1d2839c852"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"facility-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:34Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:51:03Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.211"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-rqx49",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "facility-api",
          image: "imgrepo.windeskfm.com/facility-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "facility-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-rqx49",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 20,
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 20,
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "facility-api",
      serviceAccount: "facility-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.211",
      podIPs: [
        {
          ip: "10.42.177.211",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "facility-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:16Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/facility-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/facility-api/2.5.0-master-cmms@sha256:bb4a714a617f2b39ed57c61a671be7ab557cb2393331cc25423e1da86c46be39",
          containerID: "containerd://a2feaefa4570f48ad1deb0b9b7f255ab2819f92545c6148b17bc94ebfb477a17",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "facility-client-76797ccbc4-t87kw",
      generateName: "facility-client-76797ccbc4-",
      namespace: "application",
      uid: "d66fef26-de49-4355-8ae2-f03701139896",
      resourceVersion: "239932829",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "facility-client",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "facility-client-4",
        "pod-template-hash": "76797ccbc4",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "3e2a418f72ba6beb578af26f1f63f83ee134b04b45cd87ec7222887a64542201",
        "cni.projectcalico.org/podIP": "10.42.177.195/32",
        "cni.projectcalico.org/podIPs": "10.42.177.195/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "facility-client-76797ccbc4",
          uid: "0723f5df-8ec4-48dd-b592-d23d632640e8",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"0723f5df-8ec4-48dd-b592-d23d632640e8"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"facility-client"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                  "f:volumeMounts": {
                    ".": {},
                    'k:{"mountPath":"/usr/src/app/dist/config/config.js"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                      "f:readOnly": {},
                      "f:subPath": {},
                    },
                    'k:{"mountPath":"/usr/src/app/dist/config/configdemo.js"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                      "f:readOnly": {},
                      "f:subPath": {},
                    },
                    'k:{"mountPath":"/usr/src/app/dist/config/configdev.js"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                      "f:readOnly": {},
                      "f:subPath": {},
                    },
                    'k:{"mountPath":"/usr/src/app/dist/config/configprod.js"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                      "f:readOnly": {},
                      "f:subPath": {},
                    },
                    'k:{"mountPath":"/usr/src/app/dist/config/configtest.js"}': {
                      ".": {},
                      "f:mountPath": {},
                      "f:name": {},
                      "f:readOnly": {},
                      "f:subPath": {},
                    },
                  },
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
              "f:volumes": {
                ".": {},
                'k:{"name":"config-volume"}': {
                  ".": {},
                  "f:configMap": {
                    ".": {},
                    "f:defaultMode": {},
                    "f:name": {},
                    "f:optional": {},
                  },
                  "f:name": {},
                },
              },
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:50:07Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.195"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "config-volume",
          configMap: {
            name: "facility-client-cm",
            defaultMode: 420,
            optional: false,
          },
        },
        {
          name: "kube-api-access-x92rp",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "facility-client",
          image: "imgrepo.windeskfm.com/facility-client/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "facility-client-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "config-volume",
              readOnly: true,
              mountPath: "/usr/src/app/dist/config/configprod.js",
              subPath: "configprod.js",
            },
            {
              name: "config-volume",
              readOnly: true,
              mountPath: "/usr/src/app/dist/config/configdev.js",
              subPath: "configdev.js",
            },
            {
              name: "config-volume",
              readOnly: true,
              mountPath: "/usr/src/app/dist/config/configtest.js",
              subPath: "configtest.js",
            },
            {
              name: "config-volume",
              readOnly: true,
              mountPath: "/usr/src/app/dist/config/config.js",
              subPath: "config.js",
            },
            {
              name: "config-volume",
              readOnly: true,
              mountPath: "/usr/src/app/dist/config/configdemo.js",
              subPath: "configdemo.js",
            },
            {
              name: "kube-api-access-x92rp",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "facility-client",
      serviceAccount: "facility-client",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:07Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:07Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.195",
      podIPs: [
        {
          ip: "10.42.177.195",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "facility-client",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:07Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/facility-client/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/facility-client/2.5.0-master-cmms@sha256:3956dc24a935063adc45beff5602cc45557a095e8341caf8e259c77862b085de",
          containerID: "containerd://52afb0d74bc96d4ced5a46450629f9f8fe285ba2e6f1164720b2d6ac0840812c",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "minio-api-79b6f8cb5b-m989g",
      generateName: "minio-api-79b6f8cb5b-",
      namespace: "application",
      uid: "e2b52e84-4d8e-4514-a07c-64d85728e35a",
      resourceVersion: "239932764",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "minio-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "minio-api-28",
        "pod-template-hash": "79b6f8cb5b",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "5a538c8e40ce5d0966e7b0d4373e41950174c95e3dc226e5c61f28d7fe5f15d3",
        "cni.projectcalico.org/podIP": "10.42.234.34/32",
        "cni.projectcalico.org/podIPs": "10.42.234.34/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "minio-api-79b6f8cb5b",
          uid: "d6044c88-d1fd-4e1e-a5f1-65c33d442b30",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"d6044c88-d1fd-4e1e-a5f1-65c33d442b30"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"minio-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:50:02Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.34"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-pgl7f",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "minio-api",
          image: "imgrepo.windeskfm.com/minio-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "minio-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-pgl7f",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "minio-api",
      serviceAccount: "minio-api",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:02Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:02Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.34",
      podIPs: [
        {
          ip: "10.42.234.34",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "minio-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:01Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/minio-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/minio-api/2.5.0-master-cmms@sha256:39b161b160b336e38b1f5a9b8a0a638b2113d8118401b76ce0a181953e337fcd",
          containerID: "containerd://51bec0cd8c647593c737e9200ca3fb94bdd664d8686eb226e2e77dfd812a4ac8",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "notification-api-6bb58f448-79lv6",
      generateName: "notification-api-6bb58f448-",
      namespace: "application",
      uid: "367522af-7105-4238-9cd9-b03089b89c34",
      resourceVersion: "239932895",
      creationTimestamp: "2025-07-28T11:48:33Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "notification-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "notification-api-30",
        "pod-template-hash": "6bb58f448",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "b1038d7b8617a4d8aba8c1129d81c786e5535163dfbcf4decdaef713ad5f06ba",
        "cni.projectcalico.org/podIP": "10.42.234.26/32",
        "cni.projectcalico.org/podIPs": "10.42.234.26/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "notification-api-6bb58f448",
          uid: "108175f9-5c05-4b4c-b5dc-4aa6be3d4e7e",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"108175f9-5c05-4b4c-b5dc-4aa6be3d4e7e"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"notification-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:34Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:50:13Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.26"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-4g2kb",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "notification-api",
          image: "imgrepo.windeskfm.com/notification-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "notification-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-4g2kb",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 5,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "notification-api",
      serviceAccount: "notification-api",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:33Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:13Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:50:13Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:33Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.26",
      podIPs: [
        {
          ip: "10.42.234.26",
        },
      ],
      startTime: "2025-07-28T11:48:33Z",
      containerStatuses: [
        {
          name: "notification-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:49:59Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/notification-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/notification-api/2.5.0-master-cmms@sha256:3eb9c8795359eea1c94605a904e11e9efdf9f74c50a320af0fd9803d3eb24541",
          containerID: "containerd://03be9e2e30ffd03a6216ca2d862284ba1ce5ff394816ef0227342300ceca13f2",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "user-api-74bd68c5bd-fv8mm",
      generateName: "user-api-74bd68c5bd-",
      namespace: "application",
      uid: "193681dc-aca3-4d35-adb8-b979f2bfd5a4",
      resourceVersion: "239933397",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "users-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "users-api-4",
        "pod-template-hash": "74bd68c5bd",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "0d8dbd8170b93cbe8d4f25877e2cd65344f0fd92d6fcf49507ac144849158a5e",
        "cni.projectcalico.org/podIP": "10.42.177.207/32",
        "cni.projectcalico.org/podIPs": "10.42.177.207/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "user-api-74bd68c5bd",
          uid: "43d19130-4fd5-474d-a8d4-fcf9d79dfc7f",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"43d19130-4fd5-474d-a8d4-fcf9d79dfc7f"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"users-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:51:03Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.207"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-spzrj",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "users-api",
          image: "imgrepo.windeskfm.com/users-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "users-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-spzrj",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            timeoutSeconds: 1,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "user-api",
      serviceAccount: "user-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:03Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.207",
      podIPs: [
        {
          ip: "10.42.177.207",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "users-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:30Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/users-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/users-api/2.5.0-master-cmms@sha256:da89483eece40952291f8f1021b83e950181ac27550b9ec2fba75cff8c56ef12",
          containerID: "containerd://e9c40ebaa406feae7188276fa840ce53fa676897ec22a267c424397bda15677f",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "wintegration-api-56f85c594f-hx5nj",
      generateName: "wintegration-api-56f85c594f-",
      namespace: "application",
      uid: "30c34997-37b5-42d6-89a7-336ddc3a81bf",
      resourceVersion: "239933597",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "wintegration-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "wintegration-api-6",
        "pod-template-hash": "56f85c594f",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "bf0a103aed1e5dc4b1edbaa6b7c3be42c66b75d8b1544d6555187b2a36b67616",
        "cni.projectcalico.org/podIP": "10.42.177.209/32",
        "cni.projectcalico.org/podIPs": "10.42.177.209/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "wintegration-api-56f85c594f",
          uid: "2961e401-cb39-4875-b8b2-6537daec4852",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"2961e401-cb39-4875-b8b2-6537daec4852"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"wintegration-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {},
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:51:22Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.177.209"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-p76jv",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "wintegration-api",
          image: "imgrepo.windeskfm.com/wintegration-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "wintegration-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-p76jv",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 30,
            timeoutSeconds: 5,
            periodSeconds: 600,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 30,
            timeoutSeconds: 5,
            periodSeconds: 600,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {},
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "wintegration-api",
      serviceAccount: "wintegration-api",
      nodeName: "windeskfm-test-workers-6a293621-4hgcv",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:22Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:51:22Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.100",
      podIP: "10.42.177.209",
      podIPs: [
        {
          ip: "10.42.177.209",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "wintegration-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:42Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/wintegration-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/wintegration-api/2.5.0-master-cmms@sha256:a78130563bc994cfac1a96b871649a7ecab4519c65e455db167424f60b961b2a",
          containerID: "containerd://412aa6b726a54e77f9f9160ef031b53e1af2e03a41f9f970ca76dbb53000ce40",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
  {
    metadata: {
      name: "workorder-api-5b7fb8fff7-gv8m4",
      generateName: "workorder-api-5b7fb8fff7-",
      namespace: "application",
      uid: "6b5e71b3-fa64-4b02-8813-88d2d9780cb2",
      resourceVersion: "239934008",
      creationTimestamp: "2025-07-28T11:48:32Z",
      labels: {
        "app.kubernetes.io/instance": "windeskfm-test-apps",
        "app.kubernetes.io/managed-by": "Helm",
        "app.kubernetes.io/name": "workorder-api",
        "app.kubernetes.io/version": "1.16.0",
        "helm.sh/chart": "workorder-api-4",
        "pod-template-hash": "5b7fb8fff7",
      },
      annotations: {
        "cni.projectcalico.org/containerID": "1fd6bf157bd356270616fc71de74bc3cd369ee94612af8c26b673566e6100be9",
        "cni.projectcalico.org/podIP": "10.42.234.22/32",
        "cni.projectcalico.org/podIPs": "10.42.234.22/32",
      },
      ownerReferences: [
        {
          apiVersion: "apps/v1",
          kind: "ReplicaSet",
          name: "workorder-api-5b7fb8fff7",
          uid: "b72dbd8f-888e-4eb6-951f-cd861e0ad03d",
          controller: true,
          blockOwnerDeletion: true,
        },
      ],
      managedFields: [
        {
          manager: "kube-controller-manager",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:32Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:generateName": {},
              "f:labels": {
                ".": {},
                "f:app.kubernetes.io/instance": {},
                "f:app.kubernetes.io/managed-by": {},
                "f:app.kubernetes.io/name": {},
                "f:app.kubernetes.io/version": {},
                "f:helm.sh/chart": {},
                "f:pod-template-hash": {},
              },
              "f:ownerReferences": {
                ".": {},
                'k:{"uid":"b72dbd8f-888e-4eb6-951f-cd861e0ad03d"}': {},
              },
            },
            "f:spec": {
              "f:containers": {
                'k:{"name":"workorder-api"}': {
                  ".": {},
                  "f:envFrom": {},
                  "f:image": {},
                  "f:imagePullPolicy": {},
                  "f:livenessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:name": {},
                  "f:ports": {
                    ".": {},
                    'k:{"containerPort":80,"protocol":"TCP"}': {
                      ".": {},
                      "f:containerPort": {},
                      "f:name": {},
                      "f:protocol": {},
                    },
                  },
                  "f:readinessProbe": {
                    ".": {},
                    "f:failureThreshold": {},
                    "f:httpGet": {
                      ".": {},
                      "f:path": {},
                      "f:port": {},
                      "f:scheme": {},
                    },
                    "f:initialDelaySeconds": {},
                    "f:periodSeconds": {},
                    "f:successThreshold": {},
                    "f:timeoutSeconds": {},
                  },
                  "f:resources": {},
                  "f:securityContext": {
                    ".": {},
                    "f:capabilities": {
                      ".": {},
                      "f:add": {},
                    },
                    "f:privileged": {},
                    "f:runAsNonRoot": {},
                    "f:runAsUser": {},
                  },
                  "f:terminationMessagePath": {},
                  "f:terminationMessagePolicy": {},
                },
              },
              "f:dnsPolicy": {},
              "f:enableServiceLinks": {},
              "f:imagePullSecrets": {
                ".": {},
                'k:{"name":"registry"}': {},
              },
              "f:restartPolicy": {},
              "f:schedulerName": {},
              "f:securityContext": {},
              "f:serviceAccount": {},
              "f:serviceAccountName": {},
              "f:terminationGracePeriodSeconds": {},
            },
          },
        },
        {
          manager: "calico",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:48:33Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:metadata": {
              "f:annotations": {
                ".": {},
                "f:cni.projectcalico.org/containerID": {},
                "f:cni.projectcalico.org/podIP": {},
                "f:cni.projectcalico.org/podIPs": {},
              },
            },
          },
          subresource: "status",
        },
        {
          manager: "kubelet",
          operation: "Update",
          apiVersion: "v1",
          time: "2025-07-28T11:52:06Z",
          fieldsType: "FieldsV1",
          fieldsV1: {
            "f:status": {
              "f:conditions": {
                'k:{"type":"ContainersReady"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Initialized"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
                'k:{"type":"Ready"}': {
                  ".": {},
                  "f:lastProbeTime": {},
                  "f:lastTransitionTime": {},
                  "f:status": {},
                  "f:type": {},
                },
              },
              "f:containerStatuses": {},
              "f:hostIP": {},
              "f:phase": {},
              "f:podIP": {},
              "f:podIPs": {
                ".": {},
                'k:{"ip":"10.42.234.22"}': {
                  ".": {},
                  "f:ip": {},
                },
              },
              "f:startTime": {},
            },
          },
          subresource: "status",
        },
      ],
    },
    spec: {
      volumes: [
        {
          name: "kube-api-access-849bx",
          projected: {
            sources: [
              {
                serviceAccountToken: {
                  expirationSeconds: 3607,
                  path: "token",
                },
              },
              {
                configMap: {
                  name: "kube-root-ca.crt",
                  items: [
                    {
                      key: "ca.crt",
                      path: "ca.crt",
                    },
                  ],
                },
              },
              {
                downwardAPI: {
                  items: [
                    {
                      path: "namespace",
                      fieldRef: {
                        apiVersion: "v1",
                        fieldPath: "metadata.namespace",
                      },
                    },
                  ],
                },
              },
            ],
            defaultMode: 420,
          },
        },
      ],
      containers: [
        {
          name: "workorder-api",
          image: "imgrepo.windeskfm.com/workorder-api/2.5.0-master-cmms",
          ports: [
            {
              name: "http",
              containerPort: 80,
              protocol: "TCP",
            },
          ],
          envFrom: [
            {
              configMapRef: {
                name: "workorder-api-cm",
              },
            },
          ],
          resources: {},
          volumeMounts: [
            {
              name: "kube-api-access-849bx",
              readOnly: true,
              mountPath: "/var/run/secrets/kubernetes.io/serviceaccount",
            },
          ],
          livenessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 10,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          readinessProbe: {
            httpGet: {
              path: "/health",
              port: 3000,
              scheme: "HTTP",
            },
            initialDelaySeconds: 10,
            timeoutSeconds: 5,
            periodSeconds: 50,
            successThreshold: 1,
            failureThreshold: 3,
          },
          terminationMessagePath: "/dev/termination-log",
          terminationMessagePolicy: "File",
          imagePullPolicy: "IfNotPresent",
          securityContext: {
            capabilities: {
              add: ["SYS_RESOURCE"],
            },
            privileged: true,
            runAsUser: 1000,
            runAsNonRoot: true,
          },
        },
      ],
      restartPolicy: "Always",
      terminationGracePeriodSeconds: 30,
      dnsPolicy: "ClusterFirst",
      serviceAccountName: "workorder-api",
      serviceAccount: "workorder-api",
      nodeName: "windeskfm-test-workers-6a293621-mz9lq",
      securityContext: {},
      imagePullSecrets: [
        {
          name: "registry",
        },
      ],
      schedulerName: "default-scheduler",
      tolerations: [
        {
          key: "node.kubernetes.io/not-ready",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
        {
          key: "node.kubernetes.io/unreachable",
          operator: "Exists",
          effect: "NoExecute",
          tolerationSeconds: 300,
        },
      ],
      priority: 0,
      enableServiceLinks: true,
      preemptionPolicy: "PreemptLowerPriority",
    },
    status: {
      phase: "Running",
      conditions: [
        {
          type: "Initialized",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
        {
          type: "Ready",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:52:06Z",
        },
        {
          type: "ContainersReady",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:52:06Z",
        },
        {
          type: "PodScheduled",
          status: "True",
          lastProbeTime: null,
          lastTransitionTime: "2025-07-28T11:48:32Z",
        },
      ],
      hostIP: "10.10.6.103",
      podIP: "10.42.234.22",
      podIPs: [
        {
          ip: "10.42.234.22",
        },
      ],
      startTime: "2025-07-28T11:48:32Z",
      containerStatuses: [
        {
          name: "workorder-api",
          state: {
            running: {
              startedAt: "2025-07-28T11:50:15Z",
            },
          },
          lastState: {},
          ready: true,
          restartCount: 0,
          image: "imgrepo.windeskfm.com/workorder-api/2.5.0-master-cmms:latest",
          imageID:
            "imgrepo.windeskfm.com/workorder-api/2.5.0-master-cmms@sha256:25e148ca6e2aa644ec7c8c8798dfe0393f8e4f4343de6805610eb129c20cc9fb",
          containerID: "containerd://d86810969a124d7c12fb9ba7dec14029780108ebfabe6422c0bcfa587dfbfed6",
          started: true,
        },
      ],
      qosClass: "BestEffort",
    },
  },
];
const MicroserviceStatusPopup = () => {
  const [visible, setVisible] = useState(false);

  // Derive unique services with clean names, versions and readiness status
  const services = useMemo(() => {
    const map: Record<
      string,
      {
        name: string;
        version: string;
        status: string;
        uptime: string;
        restartCount: number;
        podIP: string;
        namespace: string;
        ports: string[];
        memoryLimit: string;
        cpuLimit: string;
        lastRestart: string;
      }
    > = {};

    pods.forEach((pod: any) => {
      const labels = pod.metadata.labels || {};
      const annotations = pod.metadata.annotations || {};
      const spec = pod.spec || {};
      const status = pod.status || {};
      const containerStatuses = status.containerStatuses || [];

      // Use the proper service label if available, otherwise strip the random suffix
      const serviceName = labels["app.kubernetes.io/name"] || pod.metadata.name.replace(/-[^-]+-[^-]+$/, "");

      // Extract version from the image tag
      const image = spec.containers?.[0]?.image || "";
      const version = image.includes("/") ? image.split("/").pop()! : image;

      // Determine readiness across all containers
      const isReady = containerStatuses.length > 0 && containerStatuses.every((s: any) => s.ready);

      // Calculate uptime
      const createdAt = new Date(pod.metadata.creationTimestamp);
      const now = new Date();
      const uptimeMs = now.getTime() - createdAt.getTime();
      const uptimeHours = Math.floor(uptimeMs / (1000 * 60 * 60));
      const uptimeDays = Math.floor(uptimeHours / 24);
      const remainingHours = uptimeHours % 24;
      const uptime = uptimeDays > 0 ? `${uptimeDays}d ${remainingHours}h` : `${uptimeHours}h`;

      // Get restart count
      const restartCount = containerStatuses.reduce(
        (sum: number, container: any) => sum + (container.restartCount || 0),
        0,
      );

      // Get pod IP
      const podIP = annotations["cni.projectcalico.org/podIP"]?.split("/")[0] || status.podIP || "N/A";

      // Get namespace
      const namespace = pod.metadata.namespace || "default";

      // Get ports
      const ports = spec.containers?.[0]?.ports?.map((p: any) => `${p.containerPort}/${p.protocol}`) || [];

      // Get resource limits
      const resources = spec.containers?.[0]?.resources || {};
      const memoryLimit = resources.limits?.memory || "N/A";
      const cpuLimit = resources.limits?.cpu || "N/A";

      // Calculate last restart time
      let lastRestart = "Never";
      if (restartCount > 0) {
        const lastState = containerStatuses[0]?.lastState;
        if (lastState?.terminated?.finishedAt) {
          const restartTime = new Date(lastState.terminated.finishedAt);
          const timeDiff = now.getTime() - restartTime.getTime();
          const hoursAgo = Math.floor(timeDiff / (1000 * 60 * 60));
          const daysAgo = Math.floor(hoursAgo / 24);
          lastRestart = daysAgo > 0 ? `${daysAgo}d ago` : `${hoursAgo}h ago`;
        }
      }

      if (!map[serviceName]) {
        map[serviceName] = {
          name: serviceName,
          version,
          status: isReady ? "Up" : "Down",
          uptime,
          restartCount,
          podIP,
          namespace,
          ports,
          memoryLimit,
          cpuLimit,
          lastRestart,
        };
      } else if (map[serviceName].status === "Up" && !isReady) {
        map[serviceName].status = "Down";
      }
    });

    return Object.values(map);
  }, [pods]);

  return (
    <>
      <button type="button" className="p-link" onClick={() => setVisible(true)}>
        <i className="pi pi-cloud"></i>
        <span>{t("App Info")}</span>
      </button>

      <Dialog
        header={
          <div className="p-d-flex p-ai-center p-mb-2">
            <span style={{ fontSize: "1.25rem", fontWeight: "600" }}>Microservice Health Dashboard</span>
          </div>
        }
        visible={visible}
        onHide={() => setVisible(false)}
        modal
        style={{ width: "80vw" }}
        className="p-dialog-maximized-responsive"
        contentStyle={{ padding: "2rem", background: "#f8fafc" }}
      >
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", marginRight: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "0.5rem",
                  width: "12px",
                  height: "12px",
                  backgroundColor: "#10b981",
                  borderRadius: "50%",
                }}
              ></div>
              <span style={{ fontSize: "0.875rem" }}>Running ({services.filter((s) => s.status === "Up").length})</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", marginRight: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "0.5rem",
                  width: "12px",
                  height: "12px",
                  backgroundColor: "#ef4444",
                  borderRadius: "50%",
                }}
              ></div>
              <span style={{ fontSize: "0.875rem" }}>Down ({services.filter((s) => s.status === "Down").length})</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", marginRight: "1rem" }}>
              <i
                className="pi pi-refresh"
                style={{ fontSize: "0.75rem", color: "#f59e0b", marginRight: "0.25rem" }}
              ></i>
              <span style={{ fontSize: "0.875rem" }}>
                Total Restarts: {services.reduce((sum, s) => sum + s.restartCount, 0)}
              </span>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <span style={{ fontSize: "0.875rem", color: "#6b7280" }}>Services: {services.length}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", margin: "0 -0.5rem" }}>
          {services.map((svc) => (
            <div key={svc.name} style={{ width: "50%", padding: "0.5rem" }}>
              <Card
                className="p-shadow-2 p-border-round service-card"
                style={{
                  height: "100%",
                  background:
                    svc.status === "Up"
                      ? "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)"
                      : "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
                  border: `1px solid ${svc.status === "Up" ? "#10b981" : "#ef4444"}`,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
              >
                <div style={{ padding: "0.5rem" }}>
                  {/* Header with service name and status */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <i
                        className={`pi ${svc.status === "Up" ? "pi-check-circle" : "pi-times-circle"}`}
                        style={{
                          fontSize: "1rem",
                          color: svc.status === "Up" ? "#10b981" : "#ef4444",
                          marginRight: "0.5rem",
                        }}
                      ></i>
                      <span
                        style={{
                          fontSize: "0.9rem",
                          color: "#1f2937",
                          textTransform: "capitalize",
                          fontWeight: "600",
                        }}
                      >
                        {svc.name.replace(/-/g, " ")}
                      </span>
                    </div>
                    <Tag
                      value={svc.status}
                      severity={svc.status === "Up" ? "success" : "danger"}
                      rounded
                      style={{
                        fontWeight: "600",
                        fontSize: "0.65rem",
                        padding: "0.2rem 0.5rem",
                      }}
                    />
                  </div>

                  {/* Version */}
                  <div style={{ marginBottom: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: "0.25rem" }}>
                      <i
                        className="pi pi-tag"
                        style={{ color: "#6b7280", fontSize: "0.7rem", marginRight: "0.25rem" }}
                      ></i>
                      <small style={{ fontWeight: "500", fontSize: "0.65rem", color: "#6b7280" }}>Version:</small>
                    </div>
                    <div
                      style={{
                        color: "#374151",
                        fontSize: "0.75rem",
                        backgroundColor: "rgba(255,255,255,0.7)",
                        padding: "0.3rem 0.5rem",
                        borderRadius: "4px",
                        fontFamily: "monospace",
                        wordBreak: "break-all",
                        fontWeight: "600",
                      }}
                    >
                      {svc.version}
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <div style={{ flex: "1" }}>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "0.25rem" }}>
                        <i
                          className="pi pi-clock"
                          style={{ color: "#6b7280", fontSize: "0.65rem", marginRight: "0.25rem" }}
                        ></i>
                        <small style={{ fontWeight: "500", fontSize: "0.6rem", color: "#6b7280" }}>Uptime</small>
                      </div>
                      <div style={{ color: "#059669", fontSize: "0.75rem", fontWeight: "600" }}>{svc.uptime}</div>
                    </div>

                    <div style={{ flex: "1" }}>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "0.25rem" }}>
                        <i
                          className="pi pi-refresh"
                          style={{ color: "#6b7280", fontSize: "0.65rem", marginRight: "0.25rem" }}
                        ></i>
                        <small style={{ fontWeight: "500", fontSize: "0.6rem", color: "#6b7280" }}>Restarts</small>
                      </div>
                      <div
                        style={{
                          color: svc.restartCount > 0 ? "#dc2626" : "#059669",
                          fontSize: "0.75rem",
                          fontWeight: "600",
                        }}
                      >
                        {svc.restartCount}
                        {svc.restartCount > 0 && svc.lastRestart !== "Never" && (
                          <small style={{ color: "#6b7280", marginLeft: "0.25rem", fontSize: "0.6rem" }}>
                            ({svc.lastRestart})
                          </small>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderTop: "1px solid rgba(0,0,0,0.1)",
                      paddingTop: "0.5rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div
                        style={{
                          width: "6px",
                          height: "6px",
                          backgroundColor: svc.status === "Up" ? "#10b981" : "#ef4444",
                          borderRadius: "50%",
                          marginRight: "0.5rem",
                        }}
                      ></div>
                      <span
                        style={{
                          color: "#6b7280",
                          fontWeight: "500",
                          fontSize: "0.7rem",
                        }}
                      >
                        {svc.status === "Up" ? "Healthy" : "Down"}
                      </span>
                    </div>
                    <i
                      className="pi pi-server"
                      style={{
                        color: "#9ca3af",
                        fontSize: "0.8rem",
                      }}
                    ></i>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </Dialog>
    </>
  );
};
export default MicroserviceStatusPopup;
