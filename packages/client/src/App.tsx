import { Activity, Camera, Settings, RefreshCw, MessageSquare, Send, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

function App() {
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  
  // AI Review States
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId] = useState(uuidv4());

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: chatInput, conversationID: conversationId })
      });
      const data = await res.json();
      if (data.message) {
        setChatResponse(data.message);
      } else {
        setChatResponse("Failed to fetch review.");
      }
    } catch (err) {
      setChatResponse("Error connecting to AI Server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check if Python CV server is responding
    fetch('http://localhost:5000/')
      .then(() => setServerStatus('online'))
      .catch(() => setServerStatus('offline'));
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center py-10 px-4">
      <header className="mb-10 text-center">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center justify-center gap-4 mb-2">
          <Activity size={48} className="text-blue-400" />
          Sports Prototype AI
        </h1>
        <p className="text-slate-400">Computer Vision Performance Tracker</p>
      </header>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 relative group overflow-hidden rounded-2xl border border-slate-700 bg-slate-800/50 backdrop-blur-sm shadow-2xl p-2 flex items-center justify-center min-h-[500px]">
          {serverStatus === 'online' ? (
            <img 
              src="http://localhost:5000/video_feed" 
              alt="Live Analysis Feed" 
              className="w-full h-auto object-cover rounded-xl"
            />
          ) : (
            <div className="flex flex-col items-center text-slate-500 gap-4">
              <Camera size={64} className="opacity-50 mb-2" />
              <p className="text-xl font-medium">Waiting for CV Server...</p>
              <p className="text-sm">Make sure Python module is running on port 5000</p>
              <button 
                onClick={() => {
                  setServerStatus('checking');
                  fetch('http://localhost:5000/')
                    .then(() => setServerStatus('online'))
                    .catch(() => setServerStatus('offline'));
                }}
                className="mt-4 px-4 py-2 bg-blue-600/20 text-blue-400 rounded-lg flex gap-2 items-center hover:bg-blue-600/40 transition"
              >
                <RefreshCw size={18} /> Retry Connection
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl shadow-xl">
            <h2 className="text-xl font-semibold mb-4 flex gap-2 items-center text-slate-200">
              <Settings size={20} className="text-emerald-400" /> Control Panel
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-sm font-medium text-slate-400">CV Status</span>
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${serverStatus === 'online' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-500 border border-red-500/30'}`}>
                  {serverStatus}
                </span>
              </div>
              
              <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-800 text-sm">
                <p className="text-slate-300 font-medium mb-2">Instructions</p>
                <ul className="list-disc list-inside text-slate-400 space-y-2">
                  <li>Start the entire system using <code className="bg-slate-800 px-1 rounded text-pink-400">bun run dev</code></li>
                  <li>The Computer Vision service will automatically start alongside the frontend.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl shadow-xl flex-1 flex flex-col">
            <h2 className="text-xl font-semibold mb-4 flex gap-2 items-center text-slate-200">
              <MessageSquare size={20} className="text-blue-400" /> AI Exercise Review
            </h2>
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex-1 bg-slate-900/80 rounded-lg p-4 border border-slate-800 min-h-[150px] overflow-y-auto text-sm text-slate-300">
                {chatResponse ? chatResponse : <span className="text-slate-500 italic">Chat with AI for form tips and performance reviews...</span>}
              </div>
              <form onSubmit={handleReviewSubmit} className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="e.g., I just did 10 squats..."
                  className="flex-1 bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors text-slate-100"
                />
                <button 
                  type="submit" 
                  disabled={isLoading || !chatInput.trim()}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
