import { useEffect, useRef, useState } from 'react';
import { getWorkspaces, createWorkspace, deleteWorkspace } from '../services/workspaceService.js';
import { useSocket } from '../services/useSocket.js';

function WorkspaceModal({ onClose }) {
    const [workspaces, setWorkspaces] = useState([]);
    const [activeWs, setActiveWs] = useState(null);
    const [activeUsers, setActiveUsers] = useState([]);
    const [socketError, setSocketError] = useState('');
    const [messages, setMessages] = useState([]);
    const [msgInput, setMsgInput] = useState('');
    const [form, setForm] = useState({ name: '', description: '' });
    const [showCreate, setShowCreate] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const { socketRef, connected } = useSocket();

    // Auto scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Load workspaces
    useEffect(() => {
        getWorkspaces()
            .then(res => setWorkspaces(res.data))
            .catch(() => setError('Failed to load workspaces.'))
            .finally(() => setLoading(false));
    }, []);

    // Join socket room when workspace selected
    useEffect(() => {
        const socket = socketRef.current;
        if (!socket || !activeWs) return;

        setMessages([]);
        setActiveUsers([]);
        setSocketError('');

        const onMessage = (data) => {
            setMessages(prev => [...prev, { ...data, self: false }]);
        };

        const onActiveUsers = (data) => {
            if (data?.workspaceId === activeWs._id && Array.isArray(data.activeUsers)) {
                setActiveUsers(data.activeUsers);
            }
        };

        const onSocketError = (data) => {
            setSocketError(data?.message || 'Workspace connection failed.');
        };

        const onJoin = () => {
            setMessages(prev => [...prev, {
                system: true,
                message: 'A user joined the workspace.',
                timestamp: new Date().toISOString()
            }]);
        };

        const onLeave = () => {
            setMessages(prev => [...prev, {
                system: true,
                message: 'A user left the workspace.',
                timestamp: new Date().toISOString()
            }]);
        };

        socket.on('workspace:message', onMessage);
        socket.on('workspace:user_joined', onJoin);
        socket.on('workspace:user_left', onLeave);
        socket.on('workspace:active-users', onActiveUsers);
        socket.on('workspace:error', onSocketError);
        socket.emit('workspace:join', activeWs._id);

        return () => {
            socket.emit('workspace:leave', activeWs._id);
            socket.off('workspace:message', onMessage);
            socket.off('workspace:user_joined', onJoin);
            socket.off('workspace:user_left', onLeave);
            socket.off('workspace:active-users', onActiveUsers);
            socket.off('workspace:error', onSocketError);
        };
    }, [activeWs]);

    const sendMessage = () => {
        if (!msgInput.trim() || !activeWs || !connected) return;
        const timestamp = new Date().toISOString();
        // Add own message locally
        setMessages(prev => [...prev, { self: true, message: msgInput.trim(), timestamp }]);
        // Broadcast to others via socket
        socketRef.current.emit('workspace:message', {
            workspaceId: activeWs._id,
            message: msgInput.trim(),
        });
        setMsgInput('');
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setError('Name is required.');
        try {
            const res = await createWorkspace(form);
            setWorkspaces(prev => [...prev, res.data]);
            setForm({ name: '', description: '' });
            setShowCreate(false);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create workspace.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this workspace?')) return;
        try {
            await deleteWorkspace(id);
            setWorkspaces(prev => prev.filter(w => w._id !== id));
            if (activeWs?._id === id) setActiveWs(null);
        } catch {
            setError('Failed to delete workspace.');
        }
    };

    return (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="workspace-modal">

                <div className="workspace-modal-header">
                    <div>
                        <span className="eyebrow">REAL-TIME</span>
                        <h2>Workspaces</h2>
                    </div>
                    <div className="workspace-header-right">
                        <span className={`ws-conn-badge ${connected ? 'connected' : 'disconnected'}`}>
                            {connected ? '● Connected' : '○ Connecting...'}
                        </span>
                        <button className="icon-close" onClick={onClose}>×</button>
                    </div>
                </div>

                <div className="workspace-modal-body">

                    {/* Left — workspace list */}
                    <div className="workspace-list-panel">
                        <button className="workspace-create-btn" onClick={() => { setShowCreate(s => !s); setError(''); }}>
                            + New Workspace
                        </button>

                        {showCreate && (
                            <form className="workspace-create-form" onSubmit={handleCreate}>
                                <input
                                    placeholder="Workspace name"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    autoFocus
                                />
                                <input
                                    placeholder="Description (optional)"
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                />
                                {error && <p className="field-error">{error}</p>}
                                <div className="workspace-form-actions">
                                    <button type="button" className="cancel-btn" onClick={() => setShowCreate(false)}>Cancel</button>
                                    <button className="primary-btn">Create</button>
                                </div>
                            </form>
                        )}

                        {loading ? (
                            <p className="workspace-empty">Loading...</p>
                        ) : workspaces.length === 0 ? (
                            <p className="workspace-empty">No workspaces yet. Create one!</p>
                        ) : (
                            <ul className="workspace-items">
                                {workspaces.map(ws => (
                                    <li
                                        key={ws._id}
                                        className={`workspace-item ${activeWs?._id === ws._id ? 'active' : ''}`}
                                        onClick={() => setActiveWs(ws)}
                                    >
                                        <div className="workspace-item-info">
                                            <strong>{ws.name}</strong>
                                            {ws.description && <span>{ws.description}</span>}
                                        </div>
                                        <button
                                            className="workspace-delete-btn"
                                            onClick={(e) => { e.stopPropagation(); handleDelete(ws._id); }}
                                        >✕</button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Right — live chat panel */}
                    <div className="workspace-chat-panel">
                        {!activeWs ? (
                            <div className="workspace-chat-empty">
                                <span>◈</span>
                                <p>Select a workspace to join the live session</p>
                            </div>
                        ) : (
                            <>
                                <div className="workspace-chat-header">
                                    <strong>{activeWs.name}</strong>
                                    {activeWs.description && <span className="ws-chat-desc">{activeWs.description}</span>}
                                    <span className="ws-live-dot"></span>
                                    <span className="ws-live-label">Live · {activeUsers.length} active</span>
                                </div>
                                {socketError && <p className="field-error" role="alert">{socketError}</p>}

                                <div className="workspace-messages">
                                    {messages.length === 0 && (
                                        <p className="workspace-no-msg">No messages yet. Say something!</p>
                                    )}
                                    {messages.map((m, i) => (
                                        <div key={i} className={`ws-message ${m.self ? 'self' : m.system ? 'system' : 'other'}`}>
                                            {m.system ? (
                                                <span className="ws-system-msg">{m.message}</span>
                                            ) : (
                                                <>
                                                    <p>{m.message}</p>
                                                    <span className="ws-msg-time">
                                                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>

                                <div className="workspace-input-row">
                                    <input
                                        value={msgInput}
                                        onChange={e => setMsgInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                        placeholder={connected ? 'Type a message and press Enter...' : 'Connecting...'}
                                        disabled={!connected}
                                    />
                                    <button className="primary-btn" onClick={sendMessage} disabled={!connected}>Send</button>
                                </div>
                            </>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}

export default WorkspaceModal;
