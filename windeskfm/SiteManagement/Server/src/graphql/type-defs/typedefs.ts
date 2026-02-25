import documentTypeDefination from 'src/document/types/document.type.defination';
import duesTypeDefination from 'src/debt/types/debt.type.defination';
import periodTypeDefination from 'src/period/types/period.type.defination';
import personTypeDefination from 'src/person/types/person.type.defination';
import siteTypeDefination from 'src/site/types/site.type.defination';
import debtTypeDefination from 'src/debt/types/debt.type.defination';
import budgetTreeTypeDefination from 'src/budgetTree/types/budgetTree.type.defination';
import budgetTypeDefination from 'src/budget/types/budget.type.defination';
import limeSurveyTypeDefination from 'src/limeSurvey/types/limeSurvey.type.defination';
import expenseTypeDefination from 'src/expense/types/expense.type.defination';
import announcementTypeDefination from 'src/announcement/types/announcement.type.defination';
import companyTypeDefination from 'src/company/types/company.type.defination';
import equationTypeDefination from 'src/equation/types/equation.type.defination';

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}

${siteTypeDefination}
${documentTypeDefination}
${periodTypeDefination}
${personTypeDefination}
${debtTypeDefination}
${budgetTreeTypeDefination}
${budgetTypeDefination}
${limeSurveyTypeDefination}
${expenseTypeDefination}
${announcementTypeDefination}
${companyTypeDefination}
${equationTypeDefination}
`;
