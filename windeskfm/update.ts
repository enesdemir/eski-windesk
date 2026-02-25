import * as XLSX from 'xlsx';

// GraphQL endpoint URLs
const USER_GRAPHQL_ENDPOINT = 'https://windeskfm-prod.kutahyash.com/user-api/graphql';
const EMPLOYEE_GRAPHQL_ENDPOINT = 'https://windeskfm-prod.kutahyash.com/employee-api/graphql';

// Helper function to make GraphQL requests
async function graphqlRequest(
    endpoint: string,
    query: string,
    variables?: Record<string, any>
): Promise<any> {
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            query,
            variables,
        }),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json() as any;

    if (result.errors) {
        throw new Error(`GraphQL error: ${JSON.stringify(result.errors)}`);
    }

    return result.data;
}

// GraphQL Queries
const GET_USER_WITH_IMAGE = `
  query GetUserWithImage($username: String!) {
    users(where: { username_CONTAINS: $username }) {
      uid
      username
      imageOfUser {
        uid
        name
        url
        key
        canDelete
        canDisplay
        isActive
        isDeleted
      }
    }
  }
`;

const GET_EMPLOYEE_BY_TCKN = `
  query GetEmployeeByTCKN($tckn: String!) {
    employees(where: { tckn_CONTAINS: $tckn }) {
      uid
      tckn
      key
      firstName
      lastName
    }
  }
`;

const CREATE_IMAGE_FOR_EMPLOYEE = `
  mutation CreateImageForEmployee(
    $name: String!
    $url: String!
    $key: String!
    $canDelete: Boolean
    $canDisplay: Boolean
    $isActive: Boolean
    $isDeleted: Boolean
    $employeeUid: ID!
  ) {
    createImages(
      input: [
        {
          name: $name
          url: $url
          key: $key
          canDelete: $canDelete
          canDisplay: $canDisplay
          isActive: $isActive
          isDeleted: $isDeleted
          imageOfEmployee: { connect: { where: { node: { uid: $employeeUid } } } }
        }
      ]
    ) {
      images {
        uid
        name
        url
      }
    }
  }
`;

interface ExcelRow {
    TCKN: string;
    [key: string]: any;
}

interface UserImage {
    uid: string;
    name: string;
    url: string;
    key: string;
    canDelete: boolean;
    canDisplay: boolean;
    isActive: boolean;
    isDeleted: boolean;
}

interface ProcessResult {
    tckn: string;
    status: 'success' | 'error' | 'skipped';
    message: string;
}

async function findUserByTCKN(tckn: string): Promise<{ uid: string; image: UserImage | null } | null> {
  try {
    const data = await graphqlRequest(USER_GRAPHQL_ENDPOINT, GET_USER_WITH_IMAGE, {
      username: tckn,
    });

    if (data?.users && data.users.length > 0) {
      const user = data.users[0];
      const image = user.imageOfUser && user.imageOfUser.length > 0 ? user.imageOfUser[0] : null;
      return {
        uid: user.uid,
        image,
      };
    }
    return null;
  } catch (error) {
    console.error(`Error finding user with TCKN ${tckn}:`, error);
    return null;
  }
}

async function findEmployeeByTCKN(tckn: string): Promise<string | null> {
  try {
    const data = await graphqlRequest(EMPLOYEE_GRAPHQL_ENDPOINT, GET_EMPLOYEE_BY_TCKN, {
      tckn: tckn,
    });

    if (data?.employees && data.employees.length > 0) {
      return data.employees[0].uid;
    }
    return null;
  } catch (error) {
    console.error(`Error finding employee with TCKN ${tckn}:`, error);
    return null;
  }
}

async function createImageForEmployee(
    employeeUid: string,
    imageData: UserImage
): Promise<boolean> {
    try {
        const data = await graphqlRequest(EMPLOYEE_GRAPHQL_ENDPOINT, CREATE_IMAGE_FOR_EMPLOYEE, {
            name: imageData.name,
            url: imageData.url,
            key: imageData.key,
            canDelete: imageData.canDelete,
            canDisplay: imageData.canDisplay,
            isActive: imageData.isActive,
            isDeleted: imageData.isDeleted,
            employeeUid,
        });

        return !!data?.createImages?.images;
    } catch (error) {
        console.error(`Error creating image for employee ${employeeUid}:`, error);
        return false;
    }
}

async function processTCKN(tckn: string): Promise<ProcessResult> {
    console.log(`\n📋 Processing TCKN: ${tckn}`);

    // Step 1: Find user by TCKN (username contains TCKN)
    const user = await findUserByTCKN(tckn);
    if (!user) {
        return {
            tckn,
            status: 'skipped',
            message: 'User not found',
        };
    }

    console.log(`✅ Found user: ${user.uid}`);

    // Step 2: Check if user has an image
    if (!user.image) {
        return {
            tckn,
            status: 'skipped',
            message: 'User has no profile image',
        };
    }

    console.log(`🖼️  Found user image: ${user.image.name} - ${user.image.url}`);

    // Step 3: Find employee by TCKN (referenceId)
    const employeeUid = await findEmployeeByTCKN(tckn);
    if (!employeeUid) {
        return {
            tckn,
            status: 'skipped',
            message: 'Employee not found',
        };
    }

    console.log(`👤 Found employee: ${employeeUid}`);

    // Step 4: Create and connect image to employee
    const success = await createImageForEmployee(employeeUid, user.image);
    if (success) {
        return {
            tckn,
            status: 'success',
            message: 'Image successfully connected to employee',
        };
    } else {
        return {
            tckn,
            status: 'error',
            message: 'Failed to create/connect image to employee',
        };
    }
}

async function processExcelFile(filePath: string): Promise<void> {
    console.log(`📂 Reading Excel file: ${filePath}`);

    // Read Excel file
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data: ExcelRow[] = XLSX.utils.sheet_to_json(worksheet);

    console.log(`📊 Found ${data.length} rows in Excel file\n`);

    const results: ProcessResult[] = [];

    // Process each TCKN
    for (const row of data) {
        if (!row.TCKN) {
            console.log('⚠️  Skipping row without TCKN');
            continue;
        }

        const tckn = row.TCKN.toString().trim().replaceAll('"', '').replaceAll("'", "");
        const result = await processTCKN(tckn);
        results.push(result);

        // Small delay to avoid overwhelming the server
        await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Print summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 PROCESSING SUMMARY');
    console.log('='.repeat(60));

    const successful = results.filter((r) => r.status === 'success').length;
    const errors = results.filter((r) => r.status === 'error').length;
    const skipped = results.filter((r) => r.status === 'skipped').length;

    console.log(`✅ Successful: ${successful}`);
    console.log(`❌ Errors: ${errors}`);
    console.log(`⏭️  Skipped: ${skipped}`);
    console.log(`📝 Total: ${results.length}`);

    console.log('\n📋 Detailed Results:');
    results.forEach((result) => {
        const icon = result.status === 'success' ? '✅' : result.status === 'error' ? '❌' : '⏭️';
        console.log(`${icon} ${result.tckn}: ${result.message}`);
    });
}

// Main execution
const excelFilePath = process.argv[2] || './users.xlsx';

processExcelFile(excelFilePath)
    .then(() => {
        console.log('\n✨ Processing completed!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Fatal error:', error);
        process.exit(1);
    });
