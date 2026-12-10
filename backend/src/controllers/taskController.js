import Task from '../models/Task.js';

// Get all tasks
export const getTasks = async (req, res) => {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
};

// Get single task
export const getTask = async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        return res.status(404).json({
            message: 'Task not found'
        });
    }

    res.json(task);
};

// Create new task
export const createTask = async (req, res) => {

    const { title, description, status, owner } = req.body;

    if (!title || title.trim().length < 3 || title.trim().length > 120) {
        return res.status(400).json({
            message: 'Title must be 3–120 characters'
        });
    }

    const task = await Task.create({
        title: title.trim(),
        description: description || '',
        status: status || 'To do',
        owner: owner ? owner.trim() : '',
        userId: req.user?.userId
    });

    res.status(201).json(task);
};

// Update task
export const updateTask = async (req, res) => {

    const data = { ...req.body };

    if (data.title !== undefined) {
        data.title = data.title.trim();
    }

    if (data.owner !== undefined) {
        data.owner = data.owner.trim();
    }

    const task = await Task.findByIdAndUpdate(
        req.params.id,
        data,
        {
            new: true,
            runValidators: true
        }
    );

    if (!task) {
        return res.status(404).json({
            message: 'Task not found'
        });
    }

    res.json(task);
};

// Delete task
export const deleteTask = async (req, res) => {

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
        return res.status(404).json({
            message: 'Task not found'
        });
    }

    res.json({
        message: 'Task deleted successfully'
    });
};
