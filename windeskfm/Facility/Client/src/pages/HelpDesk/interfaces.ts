export interface IFilterIssue {
    taskCode: string | undefined | null;
    summary: string | undefined | null;
    requestedSpaces: string | undefined | null;
    requestedSpacesMultiple: string[] | undefined | null;
    selectedSpacesKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    selectedSpaceMultipleKeys?: Record<string, boolean> | undefined | null;
    requestedBy: string | undefined | null;
    issueRequestType: string[] | undefined | null;
    issueRequestTypeKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    priority: string | undefined | null;
    workspace: number | undefined | null;
    assignedUser: string | undefined | null;
    taskType: string | undefined | null;
    createdAt: string[] | undefined | null;
    updatedAt: string[] | undefined | null;
    closedAt: string[] | undefined | null;
    status: number | undefined | null;
    mainStatus?: boolean | undefined | null;
    assignedGroup?: number | undefined | null;
    searchName?: string | undefined | null;
    key?: string | undefined | null;
}