import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Loader2, Share2, Hash, Lightbulb } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SocialMedia = () => {
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [platform, setPlatform] = useState('All');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState([]);
  const [error, setError] = useState('');

  const generateContent = async () => {
    if (!productName.trim() || !productDescription.trim()) {
      setError('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API}/social/generate`, {
        product_name: productName,
        product_description: productDescription,
        platform: platform
      });
      setContent(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate content');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformColor = (platform) => {
    switch (platform) {
      case 'Pinterest': return 'from-red-500 to-red-600';
      case 'TikTok': return 'from-gray-800 to-black';
      case 'Instagram': return 'from-purple-500 to-pink-500';
      case 'Facebook': return 'from-blue-500 to-blue-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  return (
    <Layout title="Social Media Content Generator">
      {/* Info Banner */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">🚀 Free Visibility Strategies</h3>
        <p className="text-blue-800 text-sm">
          Social media is THE best way to drive free traffic to your Etsy store. Pinterest especially dominates for digital products!
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8" data-testid="social-media-form">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Social Media Content</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g., 2025 Budget Planner"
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
              placeholder="What does your product do? What problems does it solve?"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="product-description-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="platform-select"
            >
              <option value="All">All Platforms</option>
              <option value="Pinterest">Pinterest (Best for Digital Products)</option>
              <option value="TikTok">TikTok</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
            </select>
          </div>
          
          <button
            onClick={generateContent}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            data-testid="generate-content-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating Content with AI...</span>
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5" />
                <span>Generate Content</span>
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
      {content.length > 0 && (
        <div className="space-y-6" data-testid="social-content-results">
          <h3 className="text-xl font-bold text-gray-900">Your Social Media Content</h3>
          {content.map((item, index) => (
            <div key={item.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100" data-testid={`content-card-${index}`}>
              {/* Platform Header */}
              <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r ${getPlatformColor(item.platform)} text-white mb-4`}>
                <Share2 className="w-5 h-5" />
                <span className="font-bold">{item.platform}</span>
              </div>
              
              <h4 className="text-lg font-semibold text-gray-900 mb-2">{item.content_type}</h4>

              {/* Main Content */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-medium text-gray-900">Content:</h5>
                  <button
                    onClick={() => copyToClipboard(item.content, 'Content')}
                    className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{item.content}</p>
              </div>

              {/* Hashtags */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h5 className="font-medium text-gray-900 flex items-center">
                    <Hash className="w-4 h-4 mr-1" />
                    Hashtags:
                  </h5>
                  <button
                    onClick={() => copyToClipboard(item.hashtags.map(h => `#${h}`).join(' '), 'Hashtags')}
                    className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300"
                  >
                    Copy All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.hashtags.map((tag, idx) => (
                    <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div>
                <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                  <Lightbulb className="w-4 h-4 mr-1 text-yellow-600" />
                  Posting Tips:
                </h5>
                <ul className="space-y-1">
                  {item.posting_tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-green-600 mt-0.5">✓</span>
                      <span className="text-gray-700 text-sm">{tip}</span>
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

export default SocialMedia;
