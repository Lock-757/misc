import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Loader2, TrendingUp, DollarSign, Target, BarChart3, Sparkles, AlertCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StoreAnalyzer = () => {
  const [productName, setProductName] = useState('');
  const [niche, setNiche] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [similarProducts, setSimilarProducts] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const analyzeStore = async () => {
    if (!productName.trim() || !niche.trim() || !currentPrice || !productDescription.trim()) {
      setError('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const similarProductsList = similarProducts.trim() 
        ? similarProducts.split(',').map(p => p.trim()).filter(p => p)
        : [];
      
      const response = await axios.post(`${API}/analysis/store`, {
        product_name: productName,
        niche: niche,
        current_price: parseFloat(currentPrice),
        product_description: productDescription,
        similar_products: similarProductsList.length > 0 ? similarProductsList : null
      });
      setAnalysis(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze store');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProbabilityColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <Layout title="Store & Product Analyzer">
      {/* Info Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-600 p-4 mb-6 rounded-lg">
        <h3 className="font-semibold text-indigo-900 mb-2 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Analyze & Simulate Similar Stores
        </h3>
        <p className="text-indigo-800 text-sm">
          Get AI-powered competitive analysis, revenue simulations, and actionable insights based on 2025 market data.
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8" data-testid="store-analyzer-form">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Analyze Your Product</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g., 2025 Wedding Planner"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                data-testid="product-name-input"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Niche <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g., Wedding Planning"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                data-testid="niche-input"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current/Planned Price <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
              placeholder="e.g., 7.99"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="price-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              placeholder="Describe what your product does and who it's for..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="description-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Similar Competitor Products (Optional)
            </label>
            <input
              type="text"
              value={similarProducts}
              onChange={(e) => setSimilarProducts(e.target.value)}
              placeholder="Separate with commas: Product 1, Product 2, Product 3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="competitors-input"
            />
            <p className="text-xs text-gray-500 mt-1">
              Add competitor product names for deeper analysis
            </p>
          </div>
          
          <button
            onClick={analyzeStore}
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            data-testid="analyze-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing Market with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analyze & Simulate</span>
              </>
            )}
          </button>
        </div>
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" data-testid="error-message">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {analysis && (
        <div className="space-y-6" data-testid="analysis-results">
          {/* Success Probability */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Success Probability</h3>
              <div className={`text-4xl font-bold px-4 py-2 rounded-lg ${getProbabilityColor(analysis.success_probability)}`}>
                {analysis.success_probability}%
              </div>
            </div>
            <p className="text-gray-600">{analysis.market_positioning}</p>
          </div>

          {/* Revenue Simulation */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-green-600" />
              Revenue Simulation (Monthly)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Conservative */}
              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <div className="text-sm font-semibold text-yellow-800 mb-2">Conservative</div>
                <div className="text-2xl font-bold text-yellow-900 mb-1">
                  ${analysis.revenue_simulation.conservative_scenario.monthly_revenue}
                </div>
                <div className="text-xs text-yellow-700 mb-2">
                  {analysis.revenue_simulation.conservative_scenario.monthly_sales} sales/month
                </div>
                <p className="text-xs text-yellow-600">
                  {analysis.revenue_simulation.conservative_scenario.assumptions}
                </p>
              </div>

              {/* Realistic */}
              <div className="bg-green-50 rounded-lg p-4 border-2 border-green-400">
                <div className="text-sm font-semibold text-green-800 mb-2">Realistic ⭐</div>
                <div className="text-2xl font-bold text-green-900 mb-1">
                  ${analysis.revenue_simulation.realistic_scenario.monthly_revenue}
                </div>
                <div className="text-xs text-green-700 mb-2">
                  {analysis.revenue_simulation.realistic_scenario.monthly_sales} sales/month
                </div>
                <p className="text-xs text-green-600">
                  {analysis.revenue_simulation.realistic_scenario.assumptions}
                </p>
              </div>

              {/* Optimistic */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-sm font-semibold text-blue-800 mb-2">Optimistic</div>
                <div className="text-2xl font-bold text-blue-900 mb-1">
                  ${analysis.revenue_simulation.optimistic_scenario.monthly_revenue}
                </div>
                <div className="text-xs text-blue-700 mb-2">
                  {analysis.revenue_simulation.optimistic_scenario.monthly_sales} sales/month
                </div>
                <p className="text-xs text-blue-600">
                  {analysis.revenue_simulation.optimistic_scenario.assumptions}
                </p>
              </div>
            </div>
          </div>

          {/* Competitor Analysis */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-purple-600" />
              Competitor Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Market Pricing</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average Price:</span>
                    <span className="font-semibold text-gray-900">
                      ${analysis.competitor_analysis.average_competitor_price}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Your Position:</span>
                    <span className="font-semibold text-purple-600">
                      {analysis.competitor_analysis.price_positioning}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Common Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.competitor_analysis.common_tags.map((tag, idx) => (
                    <span key={idx} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Market Gaps</h4>
              <p className="text-gray-700 text-sm">{analysis.competitor_analysis.market_gaps}</p>
            </div>

            <div className="mt-4">
              <h4 className="font-semibold text-gray-800 mb-2">Successful Patterns</h4>
              <ul className="space-y-1">
                {analysis.competitor_analysis.successful_patterns.map((pattern, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span className="text-gray-700 text-sm">{pattern}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Optimization Recommendations */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-orange-600" />
              Optimization Recommendations
            </h3>
            <ul className="space-y-3">
              {analysis.optimization_recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg">
                  <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    {idx + 1}
                  </span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Steps */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white shadow-lg">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <AlertCircle className="w-6 h-6 mr-2" />
              Next Steps
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <h4 className="font-semibold mb-2">1. Optimize Pricing</h4>
                <p className="text-sm text-green-100">
                  Adjust to ${analysis.competitor_analysis.average_competitor_price} based on market average
                </p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <h4 className="font-semibold mb-2">2. Implement Tags</h4>
                <p className="text-sm text-green-100">
                  Use the common tags identified in competitor analysis
                </p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <h4 className="font-semibold mb-2">3. Fill Market Gaps</h4>
                <p className="text-sm text-green-100">
                  Focus on opportunities competitors are missing
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default StoreAnalyzer;
