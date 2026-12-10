import { useEffect, useMemo, useState } from 'react';

import SystemBanner from './components/SystemBanner.jsx';
import Sidebar from './components/Sidebar.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskForm from './components/TaskForm.jsx';
import AISummariser from './page/AISummariser.jsx';

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    uploadAttachment
} from './services/taskService.js';
function App() {

    const [tasks, setTasks] = useState([]);

    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    const [activePage, setActivePage] = useState('overview');

    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [notice, setNotice] = useState('');


    // Load tasks from MongoDB

    const loadTasks = async () => {

        try {
            const response = await getTasks();
            setTasks(Array.isArray(response.data) ? response.data : []);
        }
        catch (err) {
            console.error('Load tasks error:', err.response?.status, err.response?.data, err.message);
            setNotice('Unable to load tasks. Check backend connection.');
        }
        finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        loadTasks();
    }, []);


    // Dashboard counts

    const counts = useMemo(() => ({

        all: tasks.length,

        todo: tasks.filter(t => t.status === 'To do').length,

        doing: tasks.filter(t => t.status === 'Doing').length,

        done: tasks.filter(t => t.status === 'Done').length

    }), [tasks]);


    // Filter and search tasks

    const visibleTasks = tasks.filter(task => {

        const matchesPage =
            activePage === 'overview' ||
            Boolean(task.owner?.trim());

        const matchesFilter =
            filter === 'All' || task.status === filter;

        const matchesSearch =
            `${task.title} ${task.description} ${task.owner || ''}`
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesPage && matchesFilter && matchesSearch;

    });


    // Open create form

    const openCreate = () => {
        setEditingTask(null);
        setShowForm(true);
    };


    // Open edit form

    const openEdit = (task) => {
        setEditingTask(task);
        setShowForm(true);
    };


    // Save task

    const saveTask = async (data, pendingFiles = []) => {

        setSaving(true);
        setNotice('');

        try {
            let savedTask;
            if (editingTask) {
                const res = await updateTask(editingTask._id, data);
                savedTask = res.data?.updatedTasks || res.data;
            } else {
                const res = await createTask(data);
                savedTask = res.data;
            }

            let attachmentUploadFailed = false;
            if (pendingFiles.length > 0 && savedTask?._id) {
                const uploads = await Promise.allSettled(
                    pendingFiles.map(file => uploadAttachment(savedTask._id, file))
                );
                attachmentUploadFailed = uploads.some(result => result.status === 'rejected');
            }

            setShowForm(false);
            setEditingTask(null);
            await loadTasks();

            setNotice(attachmentUploadFailed
                ? 'Task saved, but one or more attachments could not be uploaded. Edit the task to retry.'
                : editingTask
                    ? 'Task updated successfully.'
                    : 'Task created successfully.');
        }
        catch (error) {
            console.error('Save task error:', error.response?.status, error.response?.data, error.message);
            setNotice(
                error.response?.data?.message ||
                'Unable to save task.'
            );
        }
        finally {
            setSaving(false);
        }
    };


    // Delete task

    const removeTask = async (id) => {

        if (!window.confirm('Are you sure you want to delete this task?')) {
            return;
        }

        try {

            await deleteTask(id);
            await loadTasks();

            setNotice('Task deleted successfully.');

        }
        catch {
            setNotice('Unable to delete task.');
        }
    };


    return (

        <div className="app-shell">

            <SystemBanner />

            <div className="app-body">

                <Sidebar
                    activePage={activePage}
                    setActivePage={setActivePage}
                />

                <main className="main-content">

                    <header className="topbar">

                        <div className="topbar-title">
                            {activePage === 'overview'
                                ? 'Tasks workspace'
                                : activePage === 'mytasks'
                                ? 'My workspace'
                                : 'AI Summariser'}
                        </div>

                        <div className="topbar-right">
                            <span className="online-dot"></span>
                            Local development
                            <a className="topbar-auth-link" href="/login" onClick={() => localStorage.removeItem('pulseworks_token')}>Log out</a>
                        </div>

                    </header>


                    <section className="page-content">

                        {activePage === 'aisummariser' ? (

                            <AISummariser />

                        ) : (
                            <>
                                <div className="page-heading">
                                    <div>
                                        <span className="eyebrow">
                                            WORKSPACE / {activePage === 'overview' ? 'OVERVIEW' : 'MY TASKS'}
                                        </span>
                                        <h1>
                                            {activePage === 'overview' ? 'Task Overview' : 'My Tasks'}
                                        </h1>
                                        <p>
                                            {activePage === 'overview'
                                                ? 'Organise your work and track your progress.'
                                                : 'View all tasks that have an assigned owner.'}
                                        </p>
                                        <button className="primary-btn add-task-left" onClick={openCreate}>
                                            + Add New Task
                                        </button>
                                    </div>
                                </div>

                                {activePage === 'overview' && (
                                    <div className="stats-grid">
                                        <div className="stat-card">
                                            <span>Total Tasks</span>
                                            <strong>{counts.all}</strong>
                                        </div>
                                        <div className="stat-card">
                                            <span>To Do</span>
                                            <strong>{counts.todo}</strong>
                                        </div>
                                        <div className="stat-card">
                                            <span>In Progress</span>
                                            <strong>{counts.doing}</strong>
                                        </div>
                                        <div className="stat-card">
                                            <span>Completed</span>
                                            <strong>{counts.done}</strong>
                                        </div>
                                    </div>
                                )}

                                {notice && (
                                    <div className="notice">
                                        {notice}
                                        <button onClick={() => setNotice('')}>×</button>
                                    </div>
                                )}

                                <div className="task-toolbar">
                                    <div className="filter-tabs">
                                        {['All', 'To do', 'Doing', 'Done'].map(item => (
                                            <button
                                                key={item}
                                                className={filter === item ? 'filter-tab selected' : 'filter-tab'}
                                                onClick={() => setFilter(item)}
                                            >
                                                {item}
                                                <span>
                                                    {item === 'All' ? counts.all
                                                        : item === 'To do' ? counts.todo
                                                        : item === 'Doing' ? counts.doing
                                                        : counts.done}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        className="search-input"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        placeholder="Search task or owner..."
                                    />
                                </div>

                                {loading ? (
                                    <div className="empty-state">Loading tasks...</div>
                                ) : visibleTasks.length > 0 ? (
                                    <div className="task-grid">
                                        {visibleTasks.map(task => (
                                            <TaskCard
                                                key={task._id}
                                                task={task}
                                                onEdit={openEdit}
                                                onDelete={removeTask}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <div className="empty-icon">▤</div>
                                        <h3>{activePage === 'mytasks' ? 'No assigned tasks' : 'No tasks found'}</h3>
                                        <p>
                                            {activePage === 'mytasks'
                                                ? 'Tasks with an assigned owner will appear here.'
                                                : 'Create a task to get started.'}
                                        </p>
                                        <button className="primary-btn" onClick={openCreate}>+ Create Task</button>
                                    </div>
                                )}
                            </>
                        )}

                    </section>

                </main>

            </div>


            {/* Create / Edit Form */}

            {showForm && (

                <TaskForm
                    task={editingTask}
                    onSave={saveTask}
                    onCancel={() => setShowForm(false)}
                    saving={saving}
                />

            )}

        </div>

    );
}

export default App;
