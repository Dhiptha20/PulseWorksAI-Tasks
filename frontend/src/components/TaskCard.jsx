import { useState } from 'react';
import { analyseTask } from '../services/taskService.js';

function TaskCard({ task, onEdit, onDelete }) {
    const owner = task.owner?.trim();
    const status = task.status?.toLowerCase().trim();

    const [analysis, setAnalysis] = useState(null);
    const [analysing, setAnalysing] = useState(false);
    const [showPrompt, setShowPrompt] = useState(false);
    const [prompt, setPrompt] = useState('');

    const handleAnalyseClick = () => {
        if (!showPrompt) {
            setShowPrompt(true);
            setAnalysis(null);
            return;
        }
        runAnalysis();
    };

    const runAnalysis = async () => {
        const content = `Prompt: ${prompt.trim() || 'Analyse this task'}\nTitle: ${task.title}\nDescription: ${task.description || ''}\nStatus: ${task.status}\nOwner: ${task.owner || ''}`;
        setAnalysing(true);
        setAnalysis(null);
        try {
            const res = await analyseTask(content);
            setAnalysis(res.data.result);
            setShowPrompt(false);
        } catch (err) {
            setAnalysis({ error: err.response?.data?.message || err.response?.data?.error || 'Analysis failed.' });
            setShowPrompt(false);
        } finally {
            setAnalysing(false);
        }
    };

    const cancelPrompt = () => {
        setShowPrompt(false);
        setPrompt('');
    };
    const statusColors = {
        "to do": {
            backgroundColor: "#eee8ff",
            color: "#7545c8",
            border: "1px solid #d9c9ff"
        },
        "todo": {
            backgroundColor: "#eee8ff",
            color: "#7545c8",
            border: "1px solid #d9c9ff"
        },
        "doing": {
            backgroundColor: "#fff1d6",
            color: "#a66b00",
            border: "1px solid #f3d99e"
        },
        "in progress": {
            backgroundColor: "#fff1d6",
            color: "#a66b00",
            border: "1px solid #f3d99e"
        },
        "completed": {
            backgroundColor: "#e1f6e9",
            color: "#21834a",
            border: "1px solid #b8e5c8"
        },
        "done": {
            backgroundColor: "#e1f6e9",
            color: "#21834a",
            border: "1px solid #b8e5c8"
        }
    };

    return (
        <article className="task-card">

            <div className="task-main-info">
                <h3>{task.title}</h3>

                <p className="task-description">
                    {task.description || 'No description added.'}
                </p>
            </div>

            <div className="task-tags">
                <span
                    className="status-tag"
                    style={statusColors[status] || {
                        backgroundColor: "#eeeeee",
                        color: "#555555"
                    }}
                >
                    {task.status}
                </span>
            </div>

            <div className="task-owner">
                <div className="owner-avatar">
                    {owner ? owner.charAt(0).toUpperCase() : '?'}
                </div>

                <div className="owner-details">
                    <span>ASSIGNED TO</span>
                    <strong>{owner || 'Not assigned'}</strong>
                </div>
            </div>

            {task.attachments?.length > 0 && (
                <div className="task-attachments">
                    <span className="attachments-label">Attachments</span>
                    {task.attachments.map((att, i) => (
                        <a
                            key={att.publicId || i}
                            href={att.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="attachment-link"
                        >
                            {att.originalName || `Attachment ${i + 1}`}
                        </a>
                    ))}
                </div>
            )}

            {showPrompt && (
                <div className="card-prompt-box">
                    <input
                        className="card-prompt-input"
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder="e.g. Is this understandable enough for developers?"
                        onKeyDown={e => e.key === 'Enter' && runAnalysis()}
                        autoFocus
                    />
                    <div className="card-prompt-actions">
                        <button className="card-prompt-cancel" onClick={cancelPrompt}>Cancel</button>
                        <button className="card-analyse-btn" onClick={runAnalysis} disabled={analysing}>
                            {analysing ? 'Analysing...' : '✦ Summarise'}
                        </button>
                    </div>
                </div>
            )}

            <div className="task-card-bottom">
                <button className="card-analyse-btn" onClick={handleAnalyseClick} disabled={analysing}>
                    {analysing ? 'Analysing...' : '✦ Analyse'}
                </button>
                <button onClick={() => onEdit(task)}>Edit</button>
                <button className="delete-link" onClick={() => onDelete(task._id)}>Delete</button>
            </div>

            {analysis && (
                <div className="card-analysis">
                    <button className="card-analysis-close" onClick={() => setAnalysis(null)}>×</button>
                    {analysis.error ? (
                        <p className="card-analysis-error">{analysis.error}</p>
                    ) : (
                        <>
                            <div className={`card-analysis-badge ${analysis.isValid ? 'valid' : 'invalid'}`}>
                                {analysis.isValid ? '✓ Looks good' : '✗ Needs improvement'}
                            </div>
                            {analysis.summary && (
                                <div className="card-analysis-section">
                                    <span className="card-analysis-label">SUMMARY</span>
                                    <p>{analysis.summary}</p>
                                </div>
                            )}
                            {analysis.reason && (
                                <div className="card-analysis-section">
                                    <span className="card-analysis-label">REASON / ISSUES</span>
                                    <p>{analysis.reason}</p>
                                </div>
                            )}
                            {analysis.suggestions?.length > 0 && (
                                <div className="card-analysis-section">
                                    <span className="card-analysis-label">SUGGESTIONS</span>
                                    <ul>
                                        {analysis.suggestions.map((s, i) => (
                                            <li key={i}>{s}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

        </article>
    );
}

export default TaskCard;
