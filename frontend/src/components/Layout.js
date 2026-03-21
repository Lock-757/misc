import { Link, useLocation } from 'react-router-dom';
import { Home, Lightbulb, Package, Sparkles, Share2, Store, BookOpen, TrendingUp, BarChart3, Settings } from 'lucide-react';
import Scout from './Scout';

const Layout = ({ children, title }) => {
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Niche Research', path: '/niches', icon: Lightbulb },
    { name: 'Store Analyzer', path: '/analyzer', icon: BarChart3 },
    { name: 'Product Ideas', path: '/products', icon: Package },
    { name: 'Listing Optimizer', path: '/optimize', icon: Sparkles },
    { name: 'Social Media', path: '/social', icon: Share2 },
    { name: 'Store Tracker', path: '/store', icon: Store },
    { name: 'Resources', path: '/resources', icon: BookOpen },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Etsy Store Builder Pro
                </h1>
                <p className="text-xs text-gray-600">Your Legacy Platform for Scaling Success</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800">2025 Edition</p>
                <p className="text-xs text-gray-600">AI-Powered Strategy</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <nav className="bg-white rounded-xl shadow-lg p-2 mb-8">
          <div className="flex flex-wrap gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                      : 'text-gray-700 hover:bg-purple-100'
                  }`}
                  data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Page Title */}
        {title && (
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
            <div className="h-1 w-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mt-2"></div>
          </div>
        )}

        {/* Content */}
        <main>{children}</main>
      </div>

      {/* Footer */}
      <footer className="bg-white mt-16 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600 text-sm">
              Built with 💜 for Etsy Sellers | Powered by AI | 2025 Strategies
            </p>
            <p className="text-gray-500 text-xs mt-2">
              Your legacy platform for building a profitable digital download empire
            </p>
          </div>
        </div>
      </footer>

      {/* Scout AI - Available on all pages */}
      <Scout />
    </div>
  );
};

export default Layout;