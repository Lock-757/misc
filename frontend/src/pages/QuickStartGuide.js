import { useState } from 'react';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import { CheckCircle, Circle, ArrowRight, Lightbulb, Package, Sparkles, Share2, DollarSign, Target } from 'lucide-react';

const QuickStartGuide = () => {
  const [completedSteps, setCompletedSteps] = useState([]);

  const steps = [
    {
      id: 1,
      title: 'Day 1-2: Research Your Niche',
      description: 'Find a profitable niche that matches your interests',
      action: 'Use Niche Research Tool',
      link: '/niches',
      icon: Lightbulb,
      color: 'purple',
      tasks: [
        'Generate 5 niche ideas',
        'Pick one with "Easy" difficulty and high profit potential',
        'Save your chosen niche'
      ],
      timeEstimate: '1-2 hours',
      revenue: 'Foundation'
    },
    {
      id: 2,
      title: 'Day 3-4: Analyze the Market',
      description: 'Understand competition and pricing strategy',
      action: 'Use Store Analyzer',
      link: '/analyzer',
      icon: Target,
      color: 'indigo',
      tasks: [
        'Analyze 3 similar products in your niche',
        'Note the average price point',
        'Identify market gaps',
        'Save competitor insights'
      ],
      timeEstimate: '2-3 hours',
      revenue: 'Critical for pricing'
    },
    {
      id: 3,
      title: 'Day 5-7: Generate Product Ideas',
      description: 'Create 10-20 product concepts to start',
      action: 'Use Product Ideas Generator',
      link: '/products',
      icon: Package,
      color: 'pink',
      tasks: [
        'Generate 10 product ideas minimum',
        'Mix low-ticket ($3-5) and bundle ideas',
        'Choose 5 easiest to create first',
        'Write down what you need (Canva, etc.)'
      ],
      timeEstimate: '3-4 hours',
      revenue: 'Your product line'
    },
    {
      id: 4,
      title: 'Day 8-14: Create Your Products',
      description: 'Use Canva or other tools to design',
      action: 'Design Time (External)',
      link: null,
      icon: Sparkles,
      color: 'orange',
      tasks: [
        'Start with simplest product',
        'Use free Canva templates',
        'Create 5 products this week',
        'Test download and quality'
      ],
      timeEstimate: '10-15 hours total',
      revenue: 'Your inventory'
    },
    {
      id: 5,
      title: 'Day 15-16: Optimize Listings',
      description: 'Get perfect SEO for each product',
      action: 'Use Listing Optimizer',
      link: '/optimize',
      icon: Sparkles,
      color: 'green',
      tasks: [
        'Optimize all 5 products',
        'Copy titles, tags, descriptions',
        'Paste into Etsy listings',
        'Add mockup images'
      ],
      timeEstimate: '4-6 hours',
      revenue: 'SEO = Sales'
    },
    {
      id: 6,
      title: 'Day 17-18: List on Etsy',
      description: 'Go live with your first products',
      action: 'Etsy.com (External)',
      link: null,
      icon: DollarSign,
      color: 'blue',
      tasks: [
        'Create/setup Etsy shop',
        'List all 5 products',
        'Price according to analysis',
        'Enable instant download'
      ],
      timeEstimate: '3-4 hours',
      revenue: 'LAUNCH DAY! 🎉'
    },
    {
      id: 7,
      title: 'Day 19-30: Drive Traffic',
      description: 'Free social media promotion',
      action: 'Use Social Media Tool',
      link: '/social',
      icon: Share2,
      color: 'purple',
      tasks: [
        'Generate Pinterest content',
        'Create 5 pins per product',
        'Post daily for 2 weeks',
        'Join Facebook groups'
      ],
      timeEstimate: '1 hour daily',
      revenue: 'First sales!'
    }
  ];

  const toggleStep = (stepId) => {
    if (completedSteps.includes(stepId)) {
      setCompletedSteps(completedSteps.filter(id => id !== stepId));
    } else {
      setCompletedSteps([...completedSteps, stepId]);
    }
  };

  const progress = (completedSteps.length / steps.length) * 100;

  return (
    <Layout title="Quick Start Guide - 30 Days to Your First Sale">
      {/* Progress Bar */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
          <span className="text-2xl font-bold text-purple-600">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div 
            className="bg-gradient-to-r from-purple-600 to-pink-600 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {completedSteps.length} of {steps.length} steps completed
        </p>
      </div>

      {/* Introduction */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 mb-8 text-white shadow-xl">
        <h2 className="text-2xl font-bold mb-3">Welcome! Let's Get You Making Money 💰</h2>
        <p className="text-lg mb-4 text-purple-100">
          This guide will take you from zero to your first Etsy sale in 30 days or less. 
          Follow each step carefully, check them off as you go, and stay consistent.
        </p>
        <div className="bg-white bg-opacity-20 rounded-lg p-4">
          <p className="font-semibold mb-2">💡 Success Tips:</p>
          <ul className="space-y-1 text-sm">
            <li>• Work on this 1-2 hours daily</li>
            <li>• Don't skip steps - each builds on the last</li>
            <li>• Start simple - complexity comes later</li>
            <li>• Your first product won't be perfect, and that's OK!</li>
          </ul>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = completedSteps.includes(step.id);
          const colorClasses = {
            purple: 'from-purple-500 to-purple-600',
            indigo: 'from-indigo-500 to-indigo-600',
            pink: 'from-pink-500 to-pink-600',
            orange: 'from-orange-500 to-orange-600',
            green: 'from-green-500 to-green-600',
            blue: 'from-blue-500 to-blue-600'
          };

          return (
            <div 
              key={step.id} 
              className={`bg-white rounded-xl p-6 shadow-lg border-2 transition-all ${
                isCompleted ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:shadow-xl'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <button
                      onClick={() => toggleStep(step.id)}
                      className="flex-shrink-0"
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-8 h-8 text-green-600" />
                      ) : (
                        <Circle className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                    <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${colorClasses[step.color]}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-purple-100 text-purple-700 text-xs font-semibold px-3 py-1 rounded-full mb-1">
                    {step.timeEstimate}
                  </span>
                  <div className="text-xs text-gray-600">{step.revenue}</div>
                </div>
              </div>

              {/* Tasks */}
              <div className="ml-11 mb-4">
                <h4 className="font-semibold text-gray-800 mb-2">Tasks:</h4>
                <ul className="space-y-2">
                  {step.tasks.map((task, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-purple-600 mt-1">□</span>
                      <span className="text-gray-700">{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              {step.link && (
                <div className="ml-11">
                  <Link
                    to={step.link}
                    className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
                  >
                    <span>{step.action}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Encouragement */}
      <div className="mt-8 bg-green-50 border-l-4 border-green-600 p-6 rounded-lg">
        <h3 className="font-bold text-green-900 text-lg mb-2">🎯 You Can Do This!</h3>
        <p className="text-green-800 mb-3">
          Thousands of people are making $1,000+ per month on Etsy with digital products. 
          The difference between them and people who don't succeed? They actually followed through.
        </p>
        <p className="text-green-700 font-semibold">
          Take it one step at a time. Start with Step 1 today. Your family is counting on you! 💪
        </p>
      </div>
    </Layout>
  );
};

export default QuickStartGuide;
