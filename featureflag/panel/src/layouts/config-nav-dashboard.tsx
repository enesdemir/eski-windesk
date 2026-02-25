import { useMemo } from 'react';
import { gql, useQuery } from '@apollo/client';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

const ICONS = {
  dashboard: icon('ic-dashboard'),
  ecommerce: icon('ic-ecommerce'),
};

// ----------------------------------------------------------------------

// GraphQL query to fetch projects
export const GET_APPLICATIONS = gql`
 query applications {
  applications {
    nodes {
      name
      id
      nodeId
    }
  }
}
`;
export  const GET_CUSTOMER_INSTANCES = gql`
 query customerInstances {
  customerInstances {
    nodes {
      id
      name
      appId
    }
  }
}
`;

export function useNavData() {

  const { data: customerData, loading: customerLoading, error: customerError } = useQuery(GET_CUSTOMER_INSTANCES);
  const { data, loading, error } = useQuery(GET_APPLICATIONS);

  const applicationItems = useMemo(() => {
    if (loading || error) return [];
    return data.applications.nodes.map((app: any) => ({
      title: app.name,
      path: `${paths.dashboard.apps}/${app.id}`, // Assuming the route structure
      icon: ICONS.dashboard,
    }))
  }, [data, loading, error]);

  const customerDataItems = useMemo(() => {
    if (customerLoading || customerError) return [];
    return customerData.customerInstances.nodes.map((customer: any) => ({
      title: customer.name,
      path: `${paths.dashboard.customerInstances}/${customer.id}`, // Assuming the route structure
      icon: ICONS.dashboard,
    }))
  }, [customerData, customerLoading, customerError]);

  if (loading || customerLoading) return { navData: [], loading: true };
  if (error || customerError) {
    console.error(error);
    return { navData: [], error };
  }


  const navData = [
    /**
     * Overview
     */
    {
      subheader: 'Applications',
      items: [
        {
          title: 'Apps',
          path: 'paths.dashboard.projects',
          icon: ICONS.ecommerce,
          children: applicationItems, // Add dynamic projects here
        },
      ],
    },
    {
      subheader: 'Customers',
      items: [
        {
          title: 'Customer Instances',
          path: paths.dashboard.customerInstances,
          icon: ICONS.ecommerce,
          children: customerDataItems, // Add dynamic projects here
        },
      ],
    },
  ];

  return { navData, loading: false };
}
