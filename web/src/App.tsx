import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import {
  LoginPage,
  DashboardPage,
  StoresListPage,
  StoreDetailPage,
  StoreFormPage,
  ProductsListPage,
  ProductDetailPage,
  ProductFormPage,
  NotFoundPage,
} from './pages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <Layout>
                  <DashboardPage />
                </Layout>
              }
            />

            <Route
              path="/stores"
              element={
                <Layout>
                  <StoresListPage />
                </Layout>
              }
            />

            <Route
              path="/stores/new"
              element={
                <ProtectedRoute>
                  <Layout>
                    <StoreFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/stores/:id"
              element={
                <Layout>
                  <StoreDetailPage />
                </Layout>
              }
            />

            <Route
              path="/stores/:id/edit"
              element={
                <ProtectedRoute>
                  <Layout>
                    <StoreFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/products"
              element={
                <Layout>
                  <ProductsListPage />
                </Layout>
              }
            />

            <Route
              path="/products/new"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProductFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/products/:id"
              element={
                <Layout>
                  <ProductDetailPage />
                </Layout>
              }
            />

            <Route
              path="/products/:id/edit"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProductFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
