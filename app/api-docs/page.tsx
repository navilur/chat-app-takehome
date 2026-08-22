export default function ApiDocsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">PulseChat API Specification</h1>
        <p className="text-slate-400">Open REST & Real-time WebSocket Protocol Specification v1.0</p>
      </div>

      <div className="space-y-6">
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="px-2.5 py-1 rounded text-xs font-bold bg-green-500/20 text-green-400">POST</span>
          <code className="text-indigo-300 ml-3">/auth/login</code>
          <p className="text-sm text-slate-400">Authenticate user by phone number or automatically register if non-existent.</p>
          <div className="bg-slate-950 p-4 rounded-lg font-mono text-xs text-slate-300">
            Body: &#123; "phone": "+1234567890", "name": "Jane Doe" &#125;<br/>
            Response: 200 OK &#123; "id": "usr_123", "phone": "+1234567890", "name": "Jane Doe" &#125;
          </div>
        </div>

        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="px-2.5 py-1 rounded text-xs font-bold bg-blue-500/20 text-blue-400">GET</span>
          <code className="text-indigo-300 ml-3">/conversations?userId=&#123;userId&#125;</code>
          <p className="text-sm text-slate-400">Fetch all active group and 1-on-1 conversations for a given user ID.</p>
        </div>

        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="px-2.5 py-1 rounded text-xs font-bold bg-green-500/20 text-green-400">POST</span>
          <code className="text-indigo-300 ml-3">/conversations</code>
          <p className="text-sm text-slate-400">Start a new 1-on-1 conversation or create a multi-participant group.</p>
          <div className="bg-slate-950 p-4 rounded-lg font-mono text-xs text-slate-300">
            Body: &#123; "participantIds": ["usr_1", "usr_2"], "isGroup": true, "name": "Dev Team" &#125;
          </div>
        </div>

        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="px-2.5 py-1 rounded text-xs font-bold bg-purple-500/20 text-purple-400">WS</span>
          <code className="text-indigo-300 ml-3">wss://frontend-task-chatapp.onrender.com/ws</code>
          <p className="text-sm text-slate-400">WebSocket connection for receiving instant message events in real time.</p>
        </div>
      </div>
    </div>
  );
}