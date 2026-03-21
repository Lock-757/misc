import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  MessageCircle, X, Send, Loader2, Sparkles,
  Search, Save, Calendar, FileText, TrendingUp,
  ChevronRight, Check
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Smart suggestions that trigger tools
const SMART_ACTIONS = [
  {
    category: "Research",
    icon: Search,
    color: "from-blue-500 to-cyan-500",
    actions: [
      { label: "Search Etsy trends", prompt: "Search Etsy for trending digital planners and show me what's selling" },
      { label: "Find my niche", prompt: "Help me find a profitable niche based on current trends" },
      { label: "Analyze competition", prompt: "Analyze the competition in the wedding planner niche" }
    ]
  },
  {
    category: "Save & Track",
    icon: Save,
    color: "from-green-500 to-emerald-500",
    actions: [
      { label: "Save this niche", prompt: "Save 'Digital Budget Planners' as a promising niche with high potential" },
      { label: "Log my progress", prompt: "Log a milestone: I finished my first product design today" },
      { label: "View saved ideas", prompt: "Show me all my saved research and product ideas" }
    ]
  },
  {
    category: "Daily Plan",
    icon: Calendar,
    color: "from-purple-500 to-pink-500",
    actions: [
      { label: "What should I do today?", prompt: "Create my daily plan for day 3 of building my store" },
      { label: "Set a weekly goal", prompt: "Help me set a goal to list 5 products this week" },
      { label: "Check my progress", prompt: "Show me my overall progress and stats" }
    ]
  },
  {
    category: "Create Content",
    icon: FileText,
    color: "from-orange-500 to-red-500",
    actions: [
      { label: "Draft a listing", prompt: "Help me draft an optimized listing for a minimalist budget planner" },
      { label: "Pinterest post", prompt: "Create a Pinterest post for my digital planner product" },
      { label: "Customer email", prompt: "Draft a thank you email template for customers" }
    ]
  }
];

const AICoach = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('chat'); // 'chat' or 'actions'
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI Coach. I can research, save ideas, plan your day, and create content. What would you like to do?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [lastToolUsed, setLastToolUsed] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (messageText = null) => {
    const userMessage = messageText || input;
    if (!userMessage.trim() || loading) return;

    setInput('');
    setView('chat');
    
    // Add user message
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: userMessage,
      timestamp: new Date()
    }]);
    setLoading(true);
    setLastToolUsed(null);

    try {
      const response = await axios.post(`${API}/coach/chat`, {
        message: userMessage,
        session_id: sessionId,
        context: {
          page: window.location.pathname
        }
      });

      setSessionId(response.data.session_id);
      
      // Check if a tool was used
      if (response.data.tool_used) {
        setLastToolUsed(response.data.tool_used);
      }
      
      // Add AI response
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.message,
        toolUsed: response.data.tool_used,
        timestamp: new Date()
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm having trouble connecting. Please try again!",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (prompt) => {
    sendMessage(prompt);
  };

  // Floating button when closed
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-6 bg-gradient-to-r from-violet-600 to-purple-600 text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-all z-50 flex items-center gap-2 group"
        data-testid="ai-coach-button"
        style={{ bottom: '5rem' }}
      >
        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        <span className="font-medium">AI Coach</span>
      </button>
    );
  }

  return (
    <div 
      className="fixed bottom-20 right-6 w-[380px] bg-white rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-100" 
      style={{ height: '580px', bottom: '5rem' }} 
      data-testid="ai-coach-chat"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold">AI Coach</div>
            <div className="text-xs text-purple-200">Ready to help</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView(view === 'chat' ? 'actions' : 'chat')}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            title={view === 'chat' ? 'Show actions' : 'Show chat'}
          >
            {view === 'chat' ? <TrendingUp className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Actions View */}
      {view === 'actions' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          <p className="text-sm text-gray-600 font-medium">What would you like me to do?</p>
          
          {SMART_ACTIONS.map((category, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <div className={`w-6 h-6 rounded-lg bg-gradient-to-r ${category.color} flex items-center justify-center`}>
                  <category.icon className="w-3.5 h-3.5 text-white" />
                </div>
                {category.category}
              </div>
              <div className="space-y-1.5 ml-8">
                {category.actions.map((action, actionIdx) => (
                  <button
                    key={actionIdx}
                    onClick={() => handleActionClick(action.prompt)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm text-gray-700 hover:border-purple-300 hover:bg-purple-50 transition-all flex items-center justify-between group"
                  >
                    <span>{action.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat View */}
      {view === 'chat' && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-br-md'
                      : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  {msg.toolUsed && (
                    <div className="mt-2 pt-2 border-t border-purple-200/30 flex items-center gap-1.5 text-xs text-purple-200">
                      <Check className="w-3 h-3" />
                      <span>Action completed</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 p-3 rounded-2xl rounded-bl-md shadow-sm border border-gray-100 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                  <span className="text-sm text-gray-500">Working on it...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions (show when few messages) */}
          {messages.length <= 2 && !loading && (
            <div className="px-4 py-2 border-t border-gray-100 bg-white">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {['What should I do today?', 'Search Etsy trends', 'Save an idea'].map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleActionClick(q)}
                    className="flex-shrink-0 text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full hover:bg-purple-100 transition-colors whitespace-nowrap"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask anything or describe a task..."
                className="flex-1 px-4 py-2.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all text-sm"
                disabled={loading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AICoach;
