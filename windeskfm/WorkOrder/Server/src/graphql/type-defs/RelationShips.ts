export default `#graphql

interface WorkOrderParentOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
  dateTime: LocalDateTime
}

`;
