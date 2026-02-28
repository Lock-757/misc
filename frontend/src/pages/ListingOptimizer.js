import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Loader2, Sparkles, Tag, FileText, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ListingOptimizer = () => {
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');

  const optimizeListing = async () => {
    if (!productName.trim() || !productDescription.trim() || !niche.trim()) {
      setError('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API}/listings/optimize`, {
        product_name: productName,
        product_description: productDescription,
        niche: niche
      });
      setListing(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to optimize listing');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  return (
    <Layout title="Listing Optimizer">
      {/* Input Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8" data-testid="listing-optimizer-form">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimize Your Etsy Listing for SEO</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g., 2025 Wedding Planner Printable"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="product-name-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              placeholder="Describe your product in detail..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="product-description-input"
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
          
          <button
            onClick={optimizeListing}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-3 rounded-lg font-semibold hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            data-testid="optimize-listing-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Optimizing with AI SEO...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Optimize Listing</span>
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
      {listing && (
        <div className="space-y-6" data-testid="listing-results">
          {/* SEO Score */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">SEO Score</h3>
                <p className="text-green-100 text-sm">Based on 2025 Etsy best practices</p>
              </div>
              <div className="text-5xl font-bold">{listing.seo_score}/100</div>
            </div>
          </div>

          {/* Optimized Title */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-900 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-orange-600" />
                Optimized Title
              </h4>
              <button
                onClick={() => copyToClipboard(listing.optimized_title, 'Title')}
                className="text-sm bg-orange-100 text-orange-700 px-3 py-1 rounded-lg hover:bg-orange-200"
              >
                Copy
              </button>
            </div>
            <p className="text-gray-800 font-medium">{listing.optimized_title}</p>
            <p className="text-sm text-gray-600 mt-2">{listing.optimized_title.length} characters (50-60 is optimal)</p>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-900 flex items-center">
                <Tag className="w-5 h-5 mr-2 text-purple-600" />
                13 Optimized Tags
              </h4>
              <button
                onClick={() => copyToClipboard(listing.tags.join(', '), 'Tags')}
                className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-lg hover:bg-purple-200"
              >
                Copy All
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {listing.tags.map((tag, idx) => (
                <span key={idx} className="bg-purple-100 text-purple-700 px-3 py-2 rounded-lg text-sm font-medium">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Keywords */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-900 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                High-Volume Keywords
              </h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {listing.keywords.map((keyword, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm">
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-900">Optimized Description</h4>
              <button
                onClick={() => copyToClipboard(listing.description, 'Description')}
                className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200"
              >
                Copy
              </button>
            </div>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                ✓ First 160 characters optimized for Google SEO
              </p>
            </div>
          </div>

          {/* Attributes */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Recommended Attributes</h4>
            <ul className="space-y-2">
              {listing.attributes_suggestions.map((attr, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-green-600 mt-1">✓</span>
                  <span className="text-gray-700">{attr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ListingOptimizer;
