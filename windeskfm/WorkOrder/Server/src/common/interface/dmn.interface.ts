export interface DmnInterface<T> {
  /**
   * Create method  for Repository
   */
  create(data: T | any, header): any;
  createGenericDmn(header): any;
  createMobileDmn(header): any;
  findAll(header): any;
  findAllWithPagination(neo4jQuery, header): any;
  findById(id: string, header): any;
  findOneByName(name: string, header): any;
  remove(id: string, header): any;
  update(id, updateDmnDto, header): any;
  createGenericDmnV2(header): any;
  createGenericDmnForWorkFlow(header): any;
  //createGenericDmnForWorkFlowV2(header): any;
  createGenericDmnForSLA(header)
  createGenericDmnForGroup(header)
  createGenericDmnForNotification(header)
}
