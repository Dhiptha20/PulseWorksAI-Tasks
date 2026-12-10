import { useState } from 'react';
import { analyseTask } from '../services/taskService.js';

function AISummariser() {
    const [prompt, setPrompt] = useState('');
    const [description, setDescription] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!prompt.trim()) return setError('Prompt is required.');
        setError('');
        setResult(null);
        setLoading(true);
        try {
            const content = `Prompt: ${prompt.trim()}\nDescription: ${description.trim() || 'None'}`;
            const res = await analyseTask(content);
            setResult(res.data.result);
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'AI summarisation failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setPrompt('');
        setDescription('');
        setResult(null);
        setError('');
    };

    return (
        <>
            <div className="page-heading">
                <div>
                    <span className="eyebrow">WORKSPACE / AI</span>
                    <h1>AI Summariser</h1>
                    <p>Enter a prompt and description to generate an AI-powered summary.</p>
                </div>
            </div>

            <div className="summariser-layout">

                <form className="summariser-form" onSubmit={handleSubmit}>

                    <label>
                        Prompt
                        <input
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            placeholder="e.g. Summarise this task for a team standup"
                            autoFocus
                        />
                    </label>

                    <label>
                        Description
                        <textarea
                            rows="6"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Enter the task or content description here..."
                        />
                    </label>

                    {error && <p className="field-error">{error}</p>}

                    <div className="summariser-actions">
                        <button type="button" className="cancel-btn" onClick={handleClear}>Clear</button>
                        <button className="primary-btn" disabled={loading}>
                            {loading ? 'Summarising...' : '✦ Summarise'}
                        </button>
                    </div>

                </form>

                {result && (
                    <div className="summariser-result">

                        <div className="summariser-result-header">
                            <span className="eyebrow">AI RESULT</span>
                            <button className="summariser-close" onClick={() => setResult(null)}>×</button>
                        </div>

                        <div className={`analysis-validity ${result.isValid ? 'valid' : 'invalid'}`}>
                            {result.isValid ? '✓ Looks good' : '✗ Needs improvement'}
                        </div>

                        {result.summary && (
                            <div className="summariser-section">
                                <span className="card-analysis-label">SUMMARY</span>
                                <p>{result.summary}</p>
                            </div>
                        )}

                        {result.reason && (
                            <div className="summariser-section">
                                <span className="card-analysis-label">REASON / ISSUES</span>
                                <p>{result.reason}</p>
                            </div>
                        )}

                        {result.suggestions?.length > 0 && (
                            <div className="summariser-section">
                                <span className="card-analysis-label">SUGGESTIONS</span>
                                <ul>
                                    {result.suggestions.map((s, i) => (
                                        <li key={i}>{s}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                    </div>
                )}

            </div>

        </>
    );
}

export default AISummariser;
