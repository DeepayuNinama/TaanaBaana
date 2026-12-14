import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ProductPage from './pages/ProductPage';
import Login from './pages/Admin/Login';
import Dashboard from './pages/Admin/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

function AppShell() {
  const { pathname } = useLocation();
  const isProductPage = !['/', '/login', '/dashboard'].includes(pathname);

  return (
    <div
      className={`min-h-screen flex flex-col text-tb-dark transition-colors duration-300 ${
        isProductPage ? 'bg-tb-white' : 'bg-tb-light'
      }`}
    >
      {/* Minimal Spacious Navbar */}
      <header className="sticky top-0 z-20 bg-tb-white/95 backdrop-blur-sm border-b border-tb-brown/35 shadow-smooth">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex justify-between items-center">
          <Link
            to="/"
            className="font-main text-2xl font-semibold tracking-tight text-tb-dark hover:text-tb-orange transition-colors duration-300"
          >
            Taana Baana
          </Link>
          <nav className="flex items-center gap-8 text-sm font-medium tracking-wide uppercase text-tb-dark/80">
            <Link to="/" className="hover:text-tb-orange transition-colors duration-300">
              Collection
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-14">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-tb-brown/35 bg-tb-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs tracking-wider uppercase text-tb-dark/60">
          <span className="font-main font-medium text-tb-dark">Taana Baana</span>
          <span>Handcrafted Kurti Studio</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}