import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { DashboardLayout } from 'src/layouts/dashboard';
import CustomerInstancePage from 'src/pages/dashboard/customer-instance/CustomerInstancePage';
import CustomerInstanceDetailPage from 'src/pages/dashboard/customer-instance/CustomerInstanceDetailPage';

import { LoadingScreen } from 'src/components/loading-screen';

// Sayfalar
const ProjectsPage = lazy(() => import('src/pages/dashboard/project/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('src/pages/dashboard/project/ProjectDetailPage'));

// Layout
const layoutContent = (
  <DashboardLayout>
    <Suspense fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  </DashboardLayout>
);

export const dashboardRoutes = [
  {
    path: 'dashboard',
    element: layoutContent,
    children: [
      {
        path: 'apps',
        element: <ProjectsPage />,
        children: [{ path: ':appId', element: <ProjectDetailPage /> }],
      },
      {
        path: 'customer-instances',
        element: <CustomerInstancePage />,
        children: [{ path: ':instanceId', element: <CustomerInstanceDetailPage /> }],
      },
    ],
  },
];
