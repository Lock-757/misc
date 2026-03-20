import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import { Lightbulb, Package, Sparkles, Share2, Store, BookOpen, TrendingUp, DollarSign, Target, BarChart3, Rocket } from 'lucide-react';
import DailyTasks from '../components/DailyTasks';

const Dashboard = () => {
  const quickActions = [
    {
      title: 'Find Profitable Niches',
      description: 'AI-powered research based on 2025 trends',
      icon: Lightbulb,
      path: '/niches',
      color: 'from-purple-500 to-purple-600',
      stat: '$66k/month potential'
    },
    {
      title: 'Analyze Similar Stores',
      description: 'Simulate revenue & competitive insights',
      icon: BarChart3,
      path: '/analyzer',
      color: 'from-indigo-500 to-indigo-600',
      stat: 'AI Market Analysis'
    },
    {
      title: 'Generate Product Ideas',
      description: 'Get specific, sellable digital products',
      icon: Package,
      path: '/products',
      color: 'from-pink-500 to-pink-600',
      stat: '10-20 products to start'
    },
    {
      title: 'Optimize Listings',
      description: 'SEO titles, tags, and descriptions',
      icon: Sparkles,
      path: '/optimize',
      color: 'from-orange-500 to-orange-600',
      stat: '13 tags + keywords'
    },
    {
      title: 'Social Media Content',
      description: 'Free visibility strategies',
      icon: Share2,
      path: '/social',
      color: 'from-blue-500 to-blue-600',
      stat: 'Pinterest + TikTok'
    },
    {
      title: 'Track Your Store',
      description: 'Manage products and progress',
      icon: Store,
      path: '/store',
      color: 'from-green-500 to-green-600',
      stat: 'Dashboard analytics'
    },
    {
      title: 'Best Practices',
      description: 'Proven strategies and resources',
      icon: BookOpen,
      path: '/resources',
      color: 'from-emerald-500 to-emerald-600',
      stat: '30-day roadmap'
    }
  ];

  const stats = [
    { label: 'Digital Planners', value: '$66k/mo', trend: 'Top Earner', icon: TrendingUp },
    { label: 'Printable Trackers', value: '$3-5k/mo', trend: 'High Demand', icon: DollarSign },
    { label: 'Success Rate', value: '90%+', trend: 'With Strategy', icon: Target }
  ];

  return (
    <Layout title="Welcome to Your Legacy Platform">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-2xl p-8 mb-8 text-white shadow-2xl" data-testid="dashboard-hero">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold mb-4">Build Your Etsy Empire</h1>
          <p className="text-xl mb-6 text-purple-100">
            AI-powered platform to research, create, and scale profitable digital download stores.
            Based on proven 2025 strategies.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/quick-start"
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-colors shadow-lg flex items-center space-x-2"
              data-testid="quick-start-btn"
            >
              <Rocket className="w-5 h-5" />
              <span>Start 30-Day Guide →</span>
            </Link>
            <Link
              to="/niches"
              className="bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-800 transition-colors"
              data-testid="start-research-btn"
            >
              Jump to Niche Research
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100" data-testid={`stat-card-${index}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm font-medium">{stat.label}</span>
                <Icon className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-green-600 font-medium">{stat.trend}</div>
            </div>
          );
        })}
      </div>

      {/* Daily Tasks */}
      <div className="mb-8">
        <DailyTasks dayNumber={1} />
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={index}
                to={action.path}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
                data-testid={`action-card-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${action.color} mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">{action.title}</h4>
                <p className="text-gray-600 text-sm mb-3">{action.description}</p>
                <div className="inline-block bg-purple-100 text-purple-700 text-xs font-semibold px-3 py-1 rounded-full">
                  {action.stat}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="mt-8 bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-600">
        <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Quick Start Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">1. Start with Easy Niches</h4>
            <p className="text-gray-600 text-sm">Digital planners, printable trackers, and templates are beginner-friendly with high profit potential.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">2. Mix Low & High Ticket</h4>
            <p className="text-gray-600 text-sm">Start with $1-5 items for reviews, then create $50-60 bundles for higher revenue.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">3. SEO is Everything</h4>
            <p className="text-gray-600 text-sm">Use all 13 tags, optimize titles to 50-60 chars, and include long-tail keywords.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">4. Pinterest = Free Traffic</h4>
            <p className="text-gray-600 text-sm">Create pins showing product mockups. Best free visibility strategy for digital products.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
