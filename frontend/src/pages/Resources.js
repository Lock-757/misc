import { useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { BookOpen, TrendingUp, DollarSign, Tag, Share2, Loader2, ExternalLink } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Resources = () => {
  const [scalingStrategy, setScalingStrategy] = useState('');
  const [loading, setLoading] = useState(false);
  const [showBestPractices, setShowBestPractices] = useState(true);

  const externalResources = {
    design: [
      { name: 'Canva Free Templates', url: 'https://www.canva.com/templates/', description: 'Thousands of free customizable templates' },
      { name: 'Canva Design School', url: 'https://www.canva.com/designschool/', description: 'Free design tutorials' },
      { name: 'Unsplash', url: 'https://unsplash.com/', description: 'Free high-quality stock photos' },
      { name: 'Pexels', url: 'https://www.pexels.com/', description: 'Free stock photos and videos' }
    ],
    etsy: [
      { name: 'Etsy Seller Handbook', url: 'https://www.etsy.com/seller-handbook', description: 'Official Etsy best practices' },
      { name: 'Etsy SEO Guide', url: 'https://www.etsy.com/seller-handbook/article/optimizing-your-shop-and-listings-for/1028869384481', description: 'Official SEO optimization guide' },
      { name: 'Start Selling on Etsy', url: 'https://www.etsy.com/sell', description: 'Setup your Etsy shop' }
    ],
    marketing: [
      { name: 'Pinterest Business', url: 'https://business.pinterest.com/', description: 'Create business account' },
      { name: 'Pinterest Academy', url: 'https://business.pinterest.com/en/pinterest-academy', description: 'Free Pinterest marketing courses' },
      { name: 'Tailwind for Pinterest', url: 'https://www.tailwindapp.com/', description: 'Pinterest scheduling tool (has free plan)' }
    ],
    learning: [
      { name: 'YouTube: Etsy Success', url: 'https://www.youtube.com/results?search_query=etsy+digital+downloads+tutorial', description: 'Video tutorials' },
      { name: 'YouTube: Canva Tutorials', url: 'https://www.youtube.com/results?search_query=canva+tutorial+for+beginners', description: 'Learn Canva fast' },
      { name: 'eRank', url: 'https://erank.com/', description: 'Etsy SEO and analytics tool (free tier)' }
    ]
  };

  const loadScalingStrategy = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/strategy/scaling`);
      setScalingStrategy(response.data.strategy);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const bestPractices = {
    seo: {
      title: "SEO Optimization",
      icon: Tag,
      tips: [
        "Use all 13 tags with mix of broad and long-tail keywords",
        "Keep titles 50-60 characters with keywords first",
        "First 160 chars of description optimized for Google",
        "Fill all applicable attributes and categories",
        "Research keywords with eRank or EverBee tools"
      ]
    },
    pricing: {
      title: "Pricing Strategy",
      icon: DollarSign,
      tips: [
        "Start with low-ticket items ($1-5) for reviews",
        "Create high-ticket bundles ($50-60) for higher AOV",
        "Mix of individual items and bundles",
        "Test different price points",
        "Bundle related products for value"
      ]
    },
    social: {
      title: "Social Media (Free Traffic)",
      icon: Share2,
      tips: [
        "Pinterest is #1 for digital products - create compelling pins",
        "TikTok demos showing product use cases",
        "Instagram Reels with link in bio",
        "Facebook groups - provide value, build community",
        "Post consistently - 3-5 times per week minimum"
      ]
    },
    scaling: {
      title: "Scaling Roadmap",
      icon: TrendingUp,
      tips: [
        "Phase 1 (0-10 products): Niche validation",
        "Phase 2 (10-30 products): SEO optimization, organic growth",
        "Phase 3 (30+ products): Etsy ads, product variations",
        "Target: $1k first month, $5k by month 3",
        "Upload new products weekly for consistent growth"
      ]
    }
  };

  return (
    <Layout title="Resources & Best Practices">
      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div
          className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 text-white shadow-lg cursor-pointer hover:shadow-2xl transition-all"
          onClick={() => setShowBestPractices(true)}
        >
          <BookOpen className="w-12 h-12 mb-3" />
          <h3 className="text-2xl font-bold mb-2">Best Practices Guide</h3>
          <p className="text-purple-100">Proven strategies for Etsy success in 2025</p>
        </div>
        
        <div
          className="bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-6 text-white shadow-lg cursor-pointer hover:shadow-2xl transition-all"
          onClick={() => {
            setShowBestPractices(false);
            if (!scalingStrategy) loadScalingStrategy();
          }}
          data-testid="load-scaling-strategy-btn"
        >
          <TrendingUp className="w-12 h-12 mb-3" />
          <h3 className="text-2xl font-bold mb-2">30-Day Scaling Roadmap</h3>
          <p className="text-orange-100">Step-by-step plan to reach your first $5k/month</p>
        </div>
      </div>

      {/* Best Practices */}
      {showBestPractices && (
        <div className="space-y-6" data-testid="best-practices-section">
          <h3 className="text-2xl font-bold text-gray-900">2025 Best Practices</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.values(bestPractices).map((section, index) => {
              const Icon = section.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <Icon className="w-6 h-6 text-purple-600" />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">{section.title}</h4>
                  </div>
                  <ul className="space-y-2">
                    {section.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="text-green-600 mt-1 flex-shrink-0">✓</span>
                        <span className="text-gray-700 text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Additional Resources */}
          <div className="bg-white rounded-xl p-6 shadow-lg mt-8">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Recommended Tools & Resources</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-purple-50 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Design Tools</h5>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Canva - Templates and graphics</li>
                  <li>• Adobe Photoshop - Professional editing</li>
                  <li>• Figma - Collaborative design</li>
                </ul>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Keyword Research</h5>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• eRank - Etsy SEO analysis</li>
                  <li>• EverBee - Product research</li>
                  <li>• ChatGPT - AI keyword ideas</li>
                </ul>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Content Creation</h5>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Canva - Social media graphics</li>
                  <li>• CapCut - Video editing</li>
                  <li>• Tailwind - Pinterest scheduler</li>
                </ul>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Analytics</h5>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Etsy Stats - Built-in analytics</li>
                  <li>• Google Analytics - Traffic tracking</li>
                  <li>• Pinterest Analytics - Pin performance</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Resource Hub - Direct Links */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 shadow-lg mt-8 text-white">
            <h4 className="text-2xl font-bold mb-4">🔗 Quick Access Resource Hub</h4>
            <p className="mb-6 text-indigo-100">Direct links to essential tools - click to open in new tab</p>
            
            {/* Design Resources */}
            <div className="mb-6">
              <h5 className="text-lg font-bold mb-3">Design & Templates</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {externalResources.design.map((resource, idx) => (
                  <a
                    key={idx}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-3 transition-all flex items-start space-x-2"
                  >
                    <ExternalLink className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">{resource.name}</div>
                      <div className="text-sm text-indigo-100">{resource.description}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Etsy Resources */}
            <div className="mb-6">
              <h5 className="text-lg font-bold mb-3">Etsy Help & Guides</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {externalResources.etsy.map((resource, idx) => (
                  <a
                    key={idx}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-3 transition-all flex items-start space-x-2"
                  >
                    <ExternalLink className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">{resource.name}</div>
                      <div className="text-sm text-indigo-100">{resource.description}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Marketing Resources */}
            <div className="mb-6">
              <h5 className="text-lg font-bold mb-3">Marketing & Traffic</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {externalResources.marketing.map((resource, idx) => (
                  <a
                    key={idx}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-3 transition-all flex items-start space-x-2"
                  >
                    <ExternalLink className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">{resource.name}</div>
                      <div className="text-sm text-indigo-100">{resource.description}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Learning Resources */}
            <div>
              <h5 className="text-lg font-bold mb-3">Learning & Tutorials</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {externalResources.learning.map((resource, idx) => (
                  <a
                    key={idx}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-3 transition-all flex items-start space-x-2"
                  >
                    <ExternalLink className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">{resource.name}</div>
                      <div className="text-sm text-indigo-100">{resource.description}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scaling Strategy */}
      {!showBestPractices && (
        <div data-testid="scaling-strategy-section">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              <span className="ml-3 text-gray-600">Loading your personalized roadmap...</span>
            </div>
          ) : scalingStrategy ? (
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Your 30-Day Scaling Roadmap</h3>
              <div className="prose max-w-none">
                <div className="text-gray-700 whitespace-pre-wrap">{scalingStrategy}</div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 shadow-lg text-center">
              <button
                onClick={loadScalingStrategy}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                Generate My Personalized Roadmap
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quick Wins */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white shadow-lg mt-8">
        <h3 className="text-xl font-bold mb-4">🎯 Quick Wins to Start Today</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <h4 className="font-semibold mb-2">1. Research 3 Niches</h4>
            <p className="text-sm text-green-100">Use the Niche Research tool to find your first profitable niche</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <h4 className="font-semibold mb-2">2. Create 5 Products</h4>
            <p className="text-sm text-green-100">Generate product ideas and start designing your first items</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <h4 className="font-semibold mb-2">3. Optimize & List</h4>
            <p className="text-sm text-green-100">Use the Listing Optimizer for SEO-perfect listings</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Resources;
