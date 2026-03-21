import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Compass, X, Send, Loader2, Sparkles,
  Search, Save, Calendar, FileText, TrendingUp,
  ChevronRight, Check, Settings, Brain, Zap,
  Shield, AlertTriangle, ToggleLeft, ToggleRight,
  Clock, Database, Lightbulb, ChevronDown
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

const Scout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('chat'); // 'chat', 'actions', 'settings'
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! I'm Scout, your intelligent Etsy partner. I remember our conversations, learn your patterns, and can even create new tools based on what you need. What would you like to work on?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [settings, setSettings] = useState({
    autonomy_level: 'suggest',
    auto_create_enabled: false,
    auto_create_requires_approval: true,
    full_autonomy_enabled: false,
    memory_enabled: true,
    learning_enabled: true
  });
  const [pendingTools, setPendingTools] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [memory, setMemory] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
    loadPendingTools();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await axios.get(`${API}/scout/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const loadPendingTools = async () => {
    try {
      const response = await axios.get(`${API}/scout/tools`);
      setPendingTools(response.data.pending_approval || []);
    } catch (error) {
      console.error('Failed to load tools:', error);
    }
  };

  const loadMemory = async () => {
    try {
      const response = await axios.get(`${API}/scout/memory`);
      setMemory(response.data);
    } catch (error) {
      console.error('Failed to load memory:', error);
    }
  };

  const updateSetting = async (key, value) => {
    // For full autonomy, show confirmation
    if (key === 'full_autonomy_enabled' && value === true) {
      setPendingAction({ type: 'setting', key, value });
      setShowConfirmModal(true);
      return;
    }

    try {
      const response = await axios.put(`${API}/scout/settings`, { [key]: value });
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to update setting:', error);
    }
  };

  const confirmAction = async () => {
    if (pendingAction?.type === 'setting') {
      try {
        const response = await axios.put(`${API}/scout/settings`, { 
          [pendingAction.key]: pendingAction.value 
        });
        setSettings(response.data);
      } catch (error) {
        console.error('Failed to update setting:', error);
      }
    }
    setShowConfirmModal(false);
    setPendingAction(null);
  };

  const approveTool = async (toolId) => {
    try {
      await axios.post(`${API}/scout/tools/approve/${toolId}`);
      loadPendingTools();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Great! I've activated that tool. You can now use it anytime!`,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Failed to approve tool:', error);
    }
  };

  const rejectTool = async (toolId) => {
    try {
      await axios.post(`${API}/scout/tools/reject/${toolId}`);
      loadPendingTools();
    } catch (error) {
      console.error('Failed to reject tool:', error);
    }
  };

  const sendMessage = async (messageText = null) => {
    const userMessage = messageText || input;
    if (!userMessage.trim() || loading) return;

    setInput('');
    setView('chat');
    
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: userMessage,
      timestamp: new Date()
    }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API}/scout/chat`, {
        message: userMessage,
        session_id: sessionId,
        context: {
          page: window.location.pathname,
          settings: settings
        }
      });

      setSessionId(response.data.session_id);
      
      // Add AI response
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.message,
        toolUsed: response.data.tool_name,
        timestamp: new Date()
      }]);

      // Check for new suggested tools
      if (response.data.suggested_tools?.length > 0) {
        loadPendingTools();
      }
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

  const Toggle = ({ enabled, onChange, disabled = false }) => (
    <button
      onClick={() => !disabled && onChange(!enabled)}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        enabled ? 'bg-violet-600' : 'bg-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      disabled={disabled}
    >
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
        enabled ? 'translate-x-5' : 'translate-x-0'
      }`} />
    </button>
  );

  // Floating button when closed
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-all z-50 flex items-center gap-2 group"
        data-testid="scout-button"
        style={{ bottom: '5rem' }}
      >
        <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform" />
        <span className="font-medium">Scout</span>
        {pendingTools.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full text-xs flex items-center justify-center">
            {pendingTools.length}
          </span>
        )}
      </button>
    );
  }

  return (
    <>
      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Enable Full Autonomy?</h3>
                <p className="text-sm text-gray-600">Scout will be able to act independently</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              With full autonomy, Scout can create tools, execute workflows, and make significant changes without asking first. 
              You'll still see confirmations for dangerous actions.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setPendingAction(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700"
              >
                Yes, Enable
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Scout Panel */}
      <div 
        className="fixed bottom-20 right-6 w-[400px] bg-white rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-100" 
        style={{ height: '620px', bottom: '5rem' }} 
        data-testid="scout-chat"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold">Scout</div>
              <div className="text-xs text-indigo-200 flex items-center gap-1">
                {settings.memory_enabled && <Brain className="w-3 h-3" />}
                {settings.learning_enabled && <Lightbulb className="w-3 h-3" />}
                {settings.full_autonomy_enabled && <Zap className="w-3 h-3" />}
                <span>
                  {settings.full_autonomy_enabled ? 'Full autonomy' : 
                   settings.auto_create_enabled ? 'Auto-create mode' : 'Ready to help'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setView(view === 'settings' ? 'chat' : 'settings')}
              className={`p-2 rounded-xl transition-colors ${view === 'settings' ? 'bg-white/30' : 'hover:bg-white/20'}`}
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView(view === 'actions' ? 'chat' : 'actions')}
              className={`p-2 rounded-xl transition-colors ${view === 'actions' ? 'bg-white/30' : 'hover:bg-white/20'}`}
              title="Quick actions"
            >
              <TrendingUp className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Settings View */}
        {view === 'settings' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            <div className="bg-white rounded-xl p-4 space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-violet-600" />
                Autonomy Controls
              </h3>
              
              {/* Memory */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">Memory</p>
                  <p className="text-xs text-gray-500">Remember conversations</p>
                </div>
                <Toggle 
                  enabled={settings.memory_enabled} 
                  onChange={(v) => updateSetting('memory_enabled', v)}
                />
              </div>
              
              {/* Learning */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">Learning</p>
                  <p className="text-xs text-gray-500">Learn from your patterns</p>
                </div>
                <Toggle 
                  enabled={settings.learning_enabled} 
                  onChange={(v) => updateSetting('learning_enabled', v)}
                />
              </div>

              <hr className="border-gray-200" />
              
              {/* Auto-create tools */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">Auto-create Tools</p>
                  <p className="text-xs text-gray-500">Create tools from patterns</p>
                </div>
                <Toggle 
                  enabled={settings.auto_create_enabled} 
                  onChange={(v) => updateSetting('auto_create_enabled', v)}
                />
              </div>

              {settings.auto_create_enabled && (
                <div className="flex items-center justify-between pl-4 border-l-2 border-violet-200">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Require Approval</p>
                    <p className="text-xs text-gray-500">Tools off until you approve</p>
                  </div>
                  <Toggle 
                    enabled={settings.auto_create_requires_approval} 
                    onChange={(v) => updateSetting('auto_create_requires_approval', v)}
                  />
                </div>
              )}

              <hr className="border-gray-200" />

              {/* Full autonomy */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800 flex items-center gap-1">
                    Full Autonomy
                    <Zap className="w-3 h-3 text-orange-500" />
                  </p>
                  <p className="text-xs text-gray-500">Act independently</p>
                </div>
                <Toggle 
                  enabled={settings.full_autonomy_enabled} 
                  onChange={(v) => updateSetting('full_autonomy_enabled', v)}
                />
              </div>
            </div>

            {/* Pending Tools */}
            {pendingTools.length > 0 && (
              <div className="bg-white rounded-xl p-4 space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-orange-500" />
                  Pending Approval ({pendingTools.length})
                </h3>
                {pendingTools.map((tool) => (
                  <div key={tool.id} className="border border-gray-200 rounded-lg p-3">
                    <p className="font-medium text-sm text-gray-800">{tool.name}</p>
                    <p className="text-xs text-gray-500 mb-2">{tool.description}</p>
                    <p className="text-xs text-violet-600 mb-2">{tool.reason}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveTool(tool.id)}
                        className="flex-1 text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectTool(tool.id)}
                        className="flex-1 text-xs border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Memory Stats */}
            <button
              onClick={loadMemory}
              className="w-full bg-white rounded-xl p-4 text-left hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Database className="w-4 h-4 text-violet-600" />
                Memory & Insights
                <ChevronDown className="w-4 h-4 ml-auto" />
              </h3>
              {memory && (
                <div className="mt-2 text-xs text-gray-600 space-y-1">
                  <p>Total interactions: {memory.insights?.total_interactions || 0}</p>
                  <p>Patterns learned: {memory.patterns?.length || 0}</p>
                </div>
              )}
            </button>
          </div>
        )}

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
                      className="w-full text-left px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm text-gray-700 hover:border-violet-300 hover:bg-violet-50 transition-all flex items-center justify-between group"
                    >
                      <span>{action.label}</span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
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
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-br-md'
                        : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    {msg.toolUsed && (
                      <div className={`mt-2 pt-2 border-t flex items-center gap-1.5 text-xs ${
                        msg.role === 'user' ? 'border-indigo-400/30 text-indigo-200' : 'border-gray-200 text-violet-600'
                      }`}>
                        <Check className="w-3 h-3" />
                        <span>Used: {msg.toolUsed}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-800 p-3 rounded-2xl rounded-bl-md shadow-sm border border-gray-100 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                    <span className="text-sm text-gray-500">Scout is working...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {messages.length <= 2 && !loading && (
              <div className="px-4 py-2 border-t border-gray-100 bg-white">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {['What should I do today?', 'Search Etsy trends', 'Show my progress'].map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleActionClick(q)}
                      className="flex-shrink-0 text-xs bg-violet-50 text-violet-700 px-3 py-1.5 rounded-full hover:bg-violet-100 transition-colors whitespace-nowrap"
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
                  placeholder="Ask Scout anything..."
                  className="flex-1 px-4 py-2.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 focus:bg-white transition-all text-sm"
                  disabled={loading}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Scout;
