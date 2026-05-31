import { Link, useLocation } from 'react-router-dom';
import { BarChart3, TrendingUp, Globe } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-primary text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold">基金分析平台</h1>
          </div>
          <div className="flex space-x-4">
            <Link
              to="/"
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'bg-secondary text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              基金管理
            </Link>
            <Link
              to="/analysis"
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/analysis')
                  ? 'bg-secondary text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              走势分析
            </Link>
            <Link
              to="/nasdaq"
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/nasdaq')
                  ? 'bg-secondary text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4 mr-2" />
              纳斯达克100
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
