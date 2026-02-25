
export class EmptyDesigoDto {

}
export interface DesigoLocationInsertUpdate {
    locationId: string;
    locationDescription: string;
}

export interface DesigoLocationMerger {
    to: { 
        locationId: string; 
        locationDescription: string; 
    }; 
    from: string[];
}


export interface DesicoLocationPartition {
    to: { 
        locationId: string; 
        locationDescription: string; 
        componentsId?: string[]; 
    }[];
    from: string;
};

export interface DesigoAlarmSuppression {
    kind: string;
    id: string;
    cmd: boolean;
}
