import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Package, TrendingUp, CheckCircle, Clock, Trash2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StoreTracker = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/store/products`);
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (productId, newStatus) => {
    try {
      await axios.put(`${API}/store/products/${productId}?status=${newStatus}`);
      fetchProducts();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const deleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await axios.delete(`${API}/store/products/${productId}`);
      fetchProducts();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning': return 'bg-yellow-100 text-yellow-700';
      case 'creating': return 'bg-blue-100 text-blue-700';
      case 'listed': return 'bg-green-100 text-green-700';
      case 'scaling': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'planning': return Clock;
      case 'creating': return Package;
      case 'listed': return CheckCircle;
      case 'scaling': return TrendingUp;
      default: return Package;
    }
  };

  const stats = {
    total: products.length,
    planning: products.filter(p => p.status === 'planning').length,
    creating: products.filter(p => p.status === 'creating').length,
    listed: products.filter(p => p.status === 'listed').length,
    scaling: products.filter(p => p.status === 'scaling').length,
  };

  if (loading) {
    return (
      <Layout title="Store Tracker">
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading your products...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Store Tracker">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 shadow-lg text-center">
          <div className="text-3xl font-bold text-purple-600">{stats.total}</div>
          <div className="text-sm text-gray-600 mt-1">Total Products</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-lg text-center">
          <div className="text-3xl font-bold text-yellow-600">{stats.planning}</div>
          <div className="text-sm text-gray-600 mt-1">Planning</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-lg text-center">
          <div className="text-3xl font-bold text-blue-600">{stats.creating}</div>
          <div className="text-sm text-gray-600 mt-1">Creating</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-lg text-center">
          <div className="text-3xl font-bold text-green-600">{stats.listed}</div>
          <div className="text-sm text-gray-600 mt-1">Listed</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-lg text-center">
          <div className="text-3xl font-bold text-purple-600">{stats.scaling}</div>
          <div className="text-sm text-gray-600 mt-1">Scaling</div>
        </div>
      </div>

      {/* Info */}
      {products.length === 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg text-center">
          <h3 className="font-semibold text-blue-900 mb-2">No products yet!</h3>
          <p className="text-blue-800 mb-4">
            Start by researching niches and generating product ideas. You'll be able to track them here.
          </p>
        </div>
      )}

      {/* Products List */}
      {products.length > 0 && (
        <div className="space-y-4" data-testid="products-list">
          <h3 className="text-xl font-bold text-gray-900">Your Products</h3>
          {products.map((product, index) => {
            const StatusIcon = getStatusIcon(product.status);
            return (
              <div key={product.id} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100" data-testid={`product-item-${index}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <StatusIcon className="w-6 h-6 text-purple-600" />
                      <h4 className="text-xl font-bold text-gray-900">{product.product_name}</h4>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                        {product.niche}
                      </span>
                      <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                        {product.product_type}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(product.status)}`}>
                        {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">{product.pricing_strategy}</p>
                    {product.notes && (
                      <p className="text-gray-500 text-sm mt-2 italic">{product.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                    title="Delete product"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Status Update */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => updateStatus(product.id, 'planning')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      product.status === 'planning' ? 'bg-yellow-600 text-white' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    }`}
                  >
                    Planning
                  </button>
                  <button
                    onClick={() => updateStatus(product.id, 'creating')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      product.status === 'creating' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                  >
                    Creating
                  </button>
                  <button
                    onClick={() => updateStatus(product.id, 'listed')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      product.status === 'listed' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    Listed
                  </button>
                  <button
                    onClick={() => updateStatus(product.id, 'scaling')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      product.status === 'scaling' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                    }`}
                  >
                    Scaling
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

export default StoreTracker;
