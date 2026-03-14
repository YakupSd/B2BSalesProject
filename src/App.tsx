import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from './router';
import { Toast } from './components/ui/Toast';

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toast />
    </>
  );
}
