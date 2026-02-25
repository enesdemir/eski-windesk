export interface SubscriptionFormData {
  type: string;
  institution: string;
  subscriptionOwner: string;
  building: string;
  block?: string;
  description: string;
  operationNumber: string;
  customerNumber: string;
  contractNumber: string;
  installationNumber: string;
  meterNumber: string;
  subscriberNumber: string;
  subscriptionStartDate: Date | null;
  subscriptionEndDate: Date | null;
  automaticPaymentBankAccount: string;
  documents?: any[];
}

export interface SubscriptionTableData {
  id: string;
  type: string;
  institution: string;
  subscriptionOwner: string;
  island: string;
  description: string;
  operationNumber: string;
  customerNumber: string;
  contractNumber: string;
  meterNumber: string;
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  status: string;
  _rawData?: any;
}

export interface SubscriptionTableProps {
  siteId: string;
  onAddClick: () => void;
  onRefetchChange?: (refetch: () => void) => void;
  onEdit?: (data: any) => void;
}

export interface SubscriptionCounts {
  island: number;
  building: number;
  administrativeOffice: number;
  activeCollection: number;
}

export interface SubscriptionCard {
  title: string;
  icon: string;
  widgetClass: string;
  counts: SubscriptionCounts;
}

export interface SummaryCard {
  title: string;
  subtitle: string;
  icon: string;
  widgetClass: string;
  count: number;
}
