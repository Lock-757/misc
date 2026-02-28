import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Loader2, Package, DollarSign, Sparkles, Lightbulb } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProductIdeas = () => {
  const [niche, setNiche] = useState('');
  const [productType, setProductType] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  const generateProducts = async () => {
    if (!niche.trim()) {
      setError('Please enter a niche');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API}/products/generate`, {
        niche: niche,
        product_type: productType || null
      });
      setProducts(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Product Ideas Generator">
      {/* Input Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8" data-testid="product-ideas-form">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Specific Product Ideas</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Niche <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g., Wedding Planning, Home Organization, Travel"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="niche-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Type (Optional)
            </label>
            <select
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="product-type-select"
            >
              <option value="">Any Type</option>
              <option value="Planner">Digital Planner</option>
              <option value="Template">Canva Template</option>
              <option value="Printable">Printable Tracker</option>
              <option value="Coloring">Coloring Pages</option>
              <option value="Educational">Educational Material</option>
              <option value="Wall Art">Wall Art / Prints</option>
              <option value="Stickers">Digital Stickers</option>
            </select>
          </div>
          
          <button
            onClick={generateProducts}
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-600 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            data-testid="generate-products-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating Ideas with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate Product Ideas</span>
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
      {products.length > 0 && (
        <div className="space-y-6" data-testid="product-results">
          <h3 className="text-xl font-bold text-gray-900">Your Product Ideas</h3>
          {products.map((product, index) => (
            <div key={product.id} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100" data-testid={`product-card-${index}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Package className="w-6 h-6 text-pink-600" />
                    <h4 className="text-xl font-bold text-gray-900">{product.product_name}</h4>
                  </div>
                  <span className="inline-block bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs font-semibold">
                    {product.product_type}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    ${product.suggested_price_low} - ${product.suggested_price_high}
                  </div>
                  <div className="text-sm text-gray-600">Suggested Price</div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{product.description}</p>
              </div>

              {/* Bundle Ideas */}
              <div>
                <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <Lightbulb className="w-4 h-4 mr-2 text-orange-600" />
                  Bundle Ideas (for higher profit):
                </h5>
                <ul className="space-y-1">
                  {product.bundle_ideas.map((idea, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-orange-600 mt-1">•</span>
                      <span className="text-gray-700 text-sm">{idea}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default ProductIdeas;
