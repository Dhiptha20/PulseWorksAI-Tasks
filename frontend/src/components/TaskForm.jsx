import { useEffect, useRef, useState } from 'react';
import { uploadAttachment, deleteAttachment, analyseTask } from '../services/taskService.js';

const initialForm = {
    title: '',
    description: '',
    status: 'To do',
    owner: ''
};

function TaskForm({ task, onSave, onCancel, saving }) {

    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [pendingFiles, setPendingFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [attachError, setAttachError] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [analysing, setAnalysing] = useState(false);
    const [analysePrompt, setAnalysePrompt] = useState('');
    const fileRef = useRef();

    useEffect(() => {
        if (task) {
            setForm({
                title: task.title || '',
                description: task.description || '',
                status: task.status || 'To do',
                owner: task.owner || ''
            });
            setAttachments(task.attachments || []);
        } else {
            setForm(initialForm);
            setAttachments([]);
        }
        setPendingFiles([]);
        setError('');
        setAttachError('');
        setAnalysis(null);
        setAnalysePrompt('');
    }, [task]);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (task?._id) {
            // existing task — upload immediately
            setUploading(true);
            setAttachError('');
            try {
                const res = await uploadAttachment(task._id, file);
                setAttachments(prev => [...prev, res.data.attachment]);
            } catch (err) {
                setAttachError(err.response?.data?.message || 'Upload failed.');
            } finally {
                setUploading(false);
                fileRef.current.value = '';
            }
        } else {
            // new task — queue for upload after save
            setPendingFiles(prev => [...prev, file]);
            fileRef.current.value = '';
        }
    };

    const removePending = (index) => {
        setPendingFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleDeleteAttachment = async (publicId) => {
        if (!window.confirm('Delete this attachment?')) return;
        try {
            await deleteAttachment(task._id, publicId);
            setAttachments(prev => prev.filter(a => a.publicId !== publicId));
        } catch {
            setAttachError('Failed to delete attachment.');
        }
    };

    const handleAnalyse = async () => {
        const content = `Prompt: ${analysePrompt.trim() || 'Analyse this task'}\nTitle: ${form.title}\nDescription: ${form.description}\nStatus: ${form.status}\nOwner: ${form.owner}`;
        setAnalysing(true);
        setAnalysis(null);
        try {
            const res = await analyseTask(content);
            setAnalysis(res.data.result);
        } catch (err) {
            setAnalysis({ error: err.response?.data?.message || err.response?.data?.error || 'Analysis failed. Please try again.' });
        } finally {
            setAnalysing(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (form.title.trim().length < 3 || form.title.trim().length > 120) {
            return setError('Title must be 3–120 characters');
        }
        onSave({ ...form, title: form.title.trim(), owner: form.owner.trim() }, pendingFiles);
    };

    return (
        <div
            className="modal-backdrop"
            onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
        >
            <form className="task-form" onSubmit={submit}>

                <div className="form-heading">
                    <div>
                        <span className="eyebrow">TASK MANAGEMENT</span>
                        <h2>{task ? 'Edit Task' : 'New Task'}</h2>
                    </div>
                    <button type="button" className="icon-close" onClick={onCancel}>×</button>
                </div>

                <label>
                    Task Title
                    <input name="title" value={form.title} onChange={change} placeholder="Enter task title" autoFocus />
                </label>

                {error && <p className="field-error">{error}</p>}

                <label>
                    Description
                    <textarea name="description" rows="3" value={form.description} onChange={change} placeholder="Add task details..." />
                </label>

                <div className="form-row">
                    <label>
                        Status
                        <select name="status" value={form.status} onChange={change}>
                            <option>To do</option>
                            <option>Doing</option>
                            <option>Done</option>
                        </select>
                    </label>
                    <label>
                        Owner
                        <input type="text" name="owner" value={form.owner} onChange={change} placeholder="Enter owner name" />
                    </label>
                </div>

                <div className="attachments-section">
                    <span className="eyebrow">ATTACHMENTS</span>

                    {/* Uploaded attachments (edit mode) */}
                    {attachments.length > 0 && (
                        <ul className="attachment-list">
                            {attachments.map(a => (
                                <li key={a.publicId} className="attachment-item">
                                    <a href={a.url} target="_blank" rel="noreferrer">{a.originalName || 'File'}</a>
                                    <button type="button" className="delete-link" onClick={() => handleDeleteAttachment(a.publicId)}>✕</button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Pending files (create mode) */}
                    {pendingFiles.length > 0 && (
                        <ul className="attachment-list">
                            {pendingFiles.map((f, i) => (
                                <li key={i} className="attachment-item">
                                    <span>📎 {f.name}</span>
                                    <button type="button" className="delete-link" onClick={() => removePending(i)}>✕</button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {attachError && <p className="field-error">{attachError}</p>}

                    <div className="upload-btn" onClick={() => !uploading && fileRef.current.click()}>
                        {uploading ? 'Uploading...' : '+ Add Attachment'}
                        <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleFileSelect} disabled={uploading} />
                    </div>
                </div>

                <div className="analyse-section">
                    <label style={{marginBottom: 0}}>
                        Analyse Prompt
                        <input
                            type="text"
                            value={analysePrompt}
                            onChange={e => setAnalysePrompt(e.target.value)}
                            placeholder="e.g. Is this task clear enough for a developer?"
                        />
                    </label>
                </div>

                <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={onCancel}>Cancel</button>
                    <button
                        type="button"
                        className="analyse-btn"
                        onClick={handleAnalyse}
                        disabled={analysing || !form.title.trim()}
                    >
                        {analysing ? 'Analysing...' : '✦ Analyse'}
                    </button>
                    <button className="primary-btn" disabled={saving}>{saving ? 'Saving...' : 'Save task'}</button>
                </div>

            </form>

            {analysis && (
                <div className="analysis-result">
                    <button className="card-analysis-close" onClick={() => setAnalysis(null)}>×</button>

                    <div className={`analysis-validity ${analysis.isValid ? 'valid' : 'invalid'}`}>
                        {analysis.isValid ? '✓ Task looks good' : '✗ Needs improvement'}
                    </div>

                    {analysis.error ? (
                        <p className="analysis-error">{analysis.error}</p>
                    ) : (
                        <>
                            {analysis.summary && (
                                <div className="analysis-section">
                                    <span className="analysis-label">SUMMARY</span>
                                    <p>{analysis.summary}</p>
                                </div>
                            )}
                            {analysis.reason && (
                                <div className="analysis-section">
                                    <span className="analysis-label">REASON / ISSUES</span>
                                    <p>{analysis.reason}</p>
                                </div>
                            )}
                            {analysis.suggestions?.length > 0 && (
                                <div className="analysis-section">
                                    <span className="analysis-label">SUGGESTIONS</span>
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
        </div>
    );
}

export default TaskForm;
