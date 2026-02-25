export interface IFilter {
    taskCode: string | undefined | null;
    summary: string | undefined | null;
    requestedSpaces: string | undefined | null;
    requestedSpacesMultiple: string[] | undefined | null;
    selectedSpacesKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    requestedBy: string | undefined | null;
    woCategory: string | undefined | null;
    priority: string | undefined | null;
    workspace: number | undefined | null;
    assignedUser: string | undefined | null;
    taskType: string | undefined | null;
    issueRequestType: string[] | undefined | null;
    issueRequestTypeKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    faultRequestType: string[] | undefined | null;
    faultRequestTypeKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    additionalRequestType: string[] | undefined | null;
    additionalRequestTypeKeys: Record<string, { checked: boolean; partialChecked: boolean }> | undefined | null;
    status: number | undefined | null;
    createdAt: string[] | undefined | null;
    requestedComponents: string | undefined | null;
    assignedGroup: number | undefined | null;
    searchName?: string | undefined | null;
    key?: string | undefined | null;
}