import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Settings, Download, Link2, Unlink, Store, 
  FileText, TrendingUp, Calendar, AlertCircle,
  CheckCircle, ExternalLink, Loader2
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SettingsPage = () => {
  const [etsyStatus, setEtsyStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    loadEtsyStatus();
  }, []);

  const loadEtsyStatus = async () => {
    try {
      const response = await axios.get(`${API}/etsy/status`);
      setEtsyStatus(response.data);
    } catch (error) {
      console.error('Failed to load Etsy status:', error);
    } finally {
      setLoading(false);
    }
  };

  const connectEtsy = async () => {
    setConnecting(true);
    try {
      const response = await axios.get(`${API}/etsy/auth/url`);
      // Open Etsy auth in new window
      window.open(response.data.authorization_url, '_blank');
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to start Etsy connection. Make sure ETSY_API_KEY is configured.');
    } finally {
      setConnecting(false);
    }
  };

  const disconnectEtsy = async () => {
    if (!window.confirm('Disconnect your Etsy shop?')) return;
    
    try {
      await axios.delete(`${API}/etsy/disconnect`);
      loadEtsyStatus();
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  const exportPDF = async (type) => {
    setExporting(type);
    try {
      const endpoints = {
        research: '/export/research',
        progress: '/export/progress',
        daily: '/export/daily-plan/1'
      };
      
      const response = await axios.get(`${API}${endpoints[type]}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-8" data-testid="settings-page">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Settings className="w-8 h-8 text-purple-600" />
          Settings & Integrations
        </h1>
        <p className="text-gray-600 mt-2">Connect your Etsy shop and export your data</p>
      </div>

      {/* Etsy Integration */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Etsy Integration</h2>
            <p className="text-sm text-gray-600">Connect your shop to sync real data</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-gray-600">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Checking connection...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {etsyStatus?.connected ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
                <div>
                  <p className="font-medium text-gray-900">
                    {etsyStatus?.connected ? 'Connected' : 'Not Connected'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {etsyStatus?.connected 
                      ? `Shop ID: ${etsyStatus.shop_id}`
                      : 'Connect to sync your real Etsy data'}
                  </p>
                </div>
              </div>
              
              {etsyStatus?.connected ? (
                <button
                  onClick={disconnectEtsy}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Unlink className="w-4 h-4" />
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={connectEtsy}
                  disabled={connecting || !etsyStatus?.api_key_set}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {connecting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Link2 className="w-4 h-4" />
                  )}
                  Connect Etsy
                </button>
              )}
            </div>

            {/* API Key Status */}
            {!etsyStatus?.api_key_set && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-800">API Key Required</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      To connect your Etsy shop, you need to:
                    </p>
                    <ol className="text-sm text-yellow-700 mt-2 space-y-1 list-decimal ml-4">
                      <li>Go to <a href="https://www.etsy.com/developers/register" target="_blank" rel="noopener noreferrer" className="underline">Etsy Developers</a> and create an app</li>
                      <li>Copy your API Key (Keystring)</li>
                      <li>Add it to your backend .env file as ETSY_API_KEY</li>
                      <li>Set ETSY_REDIRECT_URI to your callback URL</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {/* What you get */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-1">Real Sales Data</h4>
                <p className="text-sm text-gray-600">See actual revenue and orders</p>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-1">Sync Listings</h4>
                <p className="text-sm text-gray-600">Manage products from here</p>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-1">Auto Updates</h4>
                <p className="text-sm text-gray-600">Push changes to Etsy</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PDF Exports */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <Download className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Export Reports</h2>
            <p className="text-sm text-gray-600">Download your data as PDF</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Research Report */}
          <button
            onClick={() => exportPDF('research')}
            disabled={exporting === 'research'}
            className="p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <FileText className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
              {exporting === 'research' && <Loader2 className="w-5 h-5 animate-spin text-purple-600" />}
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Research Report</h3>
            <p className="text-sm text-gray-600">All saved niches, product ideas, and milestones</p>
          </button>

          {/* Progress Report */}
          <button
            onClick={() => exportPDF('progress')}
            disabled={exporting === 'progress'}
            className="p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-8 h-8 text-green-600 group-hover:scale-110 transition-transform" />
              {exporting === 'progress' && <Loader2 className="w-5 h-5 animate-spin text-green-600" />}
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Progress Report</h3>
            <p className="text-sm text-gray-600">Your stats, streaks, goals, and achievements</p>
          </button>

          {/* Daily Plan */}
          <button
            onClick={() => exportPDF('daily')}
            disabled={exporting === 'daily'}
            className="p-6 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-8 h-8 text-orange-600 group-hover:scale-110 transition-transform" />
              {exporting === 'daily' && <Loader2 className="w-5 h-5 animate-spin text-orange-600" />}
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Today's Plan</h3>
            <p className="text-sm text-gray-600">Printable daily task checklist</p>
          </button>
        </div>
      </div>

      {/* Scout Settings Link */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Scout AI Settings</h2>
            <p className="text-indigo-200 mt-1">Configure memory, learning, and autonomy</p>
          </div>
          <div className="text-sm bg-white/20 px-4 py-2 rounded-lg">
            Click the Scout button → Settings icon
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
