import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Loader2, TrendingUp, Target, DollarSign, Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const NicheResearch = () => {
  const [focusArea, setFocusArea] = useState('easy and profitable');
  const [loading, setLoading] = useState(false);
  const [niches, setNiches] = useState([]);
  const [error, setError] = useState('');

  const generateNiches = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API}/niches/generate`, {
        focus_area: focusArea
      });
      setNiches(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate niches');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCompetitionColor = (competition) => {
    switch (competition.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'high': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Layout title="Niche Research">
      {/* Input Section */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8" data-testid="niche-research-form">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Find Your Profitable Niche</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What are you looking for?
            </label>
            <select
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="focus-area-select"
            >
              <option value="easy and profitable">Easy to Start & Profitable</option>
              <option value="low competition high demand">Low Competition, High Demand</option>
              <option value="trending 2025">Trending in 2025</option>
              <option value="beginner friendly">Beginner Friendly</option>
              <option value="high ticket potential">High Ticket Potential</option>
            </select>
          </div>
          <button
            onClick={generateNiches}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            data-testid="generate-niches-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Researching with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate Niche Ideas</span>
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
      {niches.length > 0 && (
        <div className="space-y-6" data-testid="niche-results">
          <h3 className="text-xl font-bold text-gray-900">Your Niche Ideas</h3>
          {niches.map((niche, index) => (
            <div key={niche.id} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100" data-testid={`niche-card-${index}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">{niche.niche_name}</h4>
                  <p className="text-gray-600">{niche.target_audience}</p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex items-center space-x-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm font-semibold">Score: {niche.trending_score}/10</span>
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(niche.difficulty)}`}>
                  {niche.difficulty} Difficulty
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCompetitionColor(niche.competition_level)}`}>
                  {niche.competition_level} Competition
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                  <DollarSign className="w-3 h-3 inline mr-1" />
                  {niche.profit_potential}
                </span>
              </div>

              {/* Why Profitable */}
              <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Why This is Profitable:</h5>
                <p className="text-gray-700 text-sm">{niche.why_profitable}</p>
              </div>

              {/* Popular Products */}
              <div>
                <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <Target className="w-4 h-4 mr-2 text-purple-600" />
                  Popular Products in This Niche:
                </h5>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {niche.popular_products.map((product, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-purple-600 mt-1">•</span>
                      <span className="text-gray-700 text-sm">{product}</span>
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

export default NicheResearch;
