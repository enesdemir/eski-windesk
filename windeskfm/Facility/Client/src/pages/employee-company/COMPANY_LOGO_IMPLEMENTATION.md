# Company Logo Upload Implementation

## Overview
This document describes the implementation of company logo upload and connection functionality similar to how employee card background images are handled.

## Files Modified

### 1. CompanyCreateForm.tsx
- **Import Added**: `UploadAnyFile` from `@/functions/FileFunctions`
- **Functionality**: 
  - Logo upload using Minio service via `UploadAnyFile` utility
  - Creates Image nodes with `CompanyLogo` label
  - Establishes `COMPANY_LOGO` relationship between Company and Image
  - Proper error handling and user feedback

### 2. CompanyEditForm.tsx
- **Import Added**: `UploadAnyFile` from `@/functions/FileFunctions`
- **Current Status**: Temporarily shows information message about feature coming soon
- **Reason**: GraphQL update mutation for employee companies not yet available
- **Future Implementation**: Commented code ready for when update mutation becomes available

## Implementation Details

### Company Creation Process
1. User uploads logo image via file input
2. Image converted from base64 to File object using `base64ToFile` utility
3. Upload to Minio using `UploadAnyFile("company-logos", file)`
4. Create Company with Logo relationship in GraphQL mutation:
   ```javascript
   const companyData = {
     uid: `company-${Date.now()}`, // Required unique identifier
     name: data.name,
     Logo: {
       create: {
         node: {
           labels: ["Image", "CompanyLogo"],
           canDelete: true,
           canDisplay: true,
           isActive: true,
           isDeleted: false,
           name: "company-logo.jpg",
           url: logoImageUrl,
           key: `company-logo-${Date.now()}`
         }
       }
     }
   };
   ```

### Company Update Process (Future Implementation)
When the `updateCompanies` mutation becomes available for the employee service:

1. Create GraphQL mutation file: `employeeCompanyUpdate.mutation.general.tsx`
2. Generate types with `npm run codegen`
3. Import and use the update mutation hook
4. Follow similar upload process as create, but use update mutation instead

## GraphQL Schema Requirements

### Current Schema (Working)
- `createCompanies` mutation available with Logo relationship support
- Company type has `Logo: Image @relationship(type: "COMPANY_LOGO", direction: OUT)`
- `CompanyCreateInput` requires:
  - `uid: ID!` (required unique identifier)
  - `name: String!` (required company name)
  - `Logo: CompanyLogoFieldInput` (optional logo field)
- `CompanyLogoFieldInput.create: CompanyLogoCreateFieldInput`
- `CompanyLogoCreateFieldInput.node: ImageCreateInput` (no edge properties needed)

### Future Schema (Needed for Edit)
- `updateCompanies` mutation for `@api(name: generalEmployee)`
- Support for updating Logo relationships

## File Structure
```
/pages/employee-company/forms/
├── CompanyCreateForm.tsx     ✅ Implemented
├── CompanyEditForm.tsx       ⏳ Ready for update mutation

/functions/
├── FileFunctions.tsx         ✅ Using UploadAnyFile utility

/graphql/mutations/employee/
├── employeeCompany.mutation.general.tsx  ✅ Create mutation
└── [future] employeeCompanyUpdate.mutation.general.tsx  ⏳ Update mutation
```

## Testing Recommendations

1. **Create Company with Logo**:
   - Upload various image formats (jpg, png, webp)
   - Test with large images
   - Test without logo (should work normally)
   - Verify image appears in Minio bucket under "company-logos" folder

2. **Error Handling**:
   - Test with invalid file types
   - Test with network issues during upload
   - Verify proper error messages are displayed

3. **Integration**:
   - Verify created company appears in company listings
   - Test logo URL accessibility
   - Confirm Neo4j relationships are properly created

## Benefits of This Implementation

1. **Consistency**: Matches the pattern used in employee card background images
2. **Scalability**: Uses centralized Minio service for file storage
3. **Relationship Management**: Proper GraphQL relationships for data integrity
4. **Error Handling**: Comprehensive error handling and user feedback
5. **Future Ready**: Edit functionality prepared for when GraphQL schema supports it

## Next Steps

1. When `updateCompanies` mutation becomes available:
   - Uncomment the edit functionality in `CompanyEditForm.tsx`
   - Test the update process thoroughly
   
2. Consider adding:
   - Image preview before upload
   - Image compression for large files
   - Support for multiple image formats
   - Drag & drop functionality