export class ComponentDto {
  componentId: number;
  componentName: string;
  systemId: number;
  systemName: string;

  constructor(data: Partial<ComponentDto>) {
    Object.assign(this, data);
  }
}
