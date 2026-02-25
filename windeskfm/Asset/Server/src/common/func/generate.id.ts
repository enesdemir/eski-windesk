
export function generateHeaderId(count:string, headerName:string) {
    let id = '';
    for (let i = 0; i < 10 - count.length; i++) {
        id += '0';
    }
    id += count;
    return headerName+id;
}


export function generatePreqItemId(countMaterial:number) {
    
    const preqId = (countMaterial * 10 + 10).toString();
    let id = '';
    for (let i = 0; i < 5 - preqId.length; i++) {
        id += '0';
    }
    id += preqId;
    return id;
}