import {Router} from 'express';
import Task from '../models/Task.js';
import upload from '../middlewares/upload.js';
import cloudinary from '../config/cloudinary.js';
import mongoose from 'mongoose';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        const tasks = await Task.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        next(err);
    }
});

router.get('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID.' });
        }
        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: 'Task not found.' });
        res.json(task);
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID.' });
        }
        const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: 'Task not found.' });
        res.json({ message: 'Task deleted successfully.', task });
    } catch (err) {
        next(err);
    }
});

router.post('/', async (req, res, next) => {
    try {
        const { title, description = '', status = 'To do', owner = '' } = req.body ?? {};
        if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
            return res.status(400).json({ message: 'Title must be between 3 and 120 characters.' });
        }
        const task = await Task.create({
            title: title.trim(),
            description,
            status,
            owner,
            userId: req.user.userId,
        });
        res.status(201).json(task);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        next(err);
    }
});

router.put('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID.' });
        }
        const { title, description, status, owner } = req.body ?? {};
        if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
            return res.status(400).json({ message: 'Title must be between 3 and 120 characters.' });
        }
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            { $set: { title: title.trim(), description, status, owner } },
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).json({ message: 'Task not found.' });
        res.json(task);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        next(err);
    }
});



// Upload attachment to a task
router.post('/:id/attachments', upload.single('file'), async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const attachment = {
            url: req.file.path,
            publicId: req.file.filename,
            originalName: req.file.originalname,
            format: req.file.format || req.file.mimetype,
        };

        task.attachments.push(attachment);
        await task.save();

        res.status(201).json({ message: 'Attachment uploaded', attachment });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete attachment from a task
router.delete('/:id/attachments/:publicId', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const publicId = decodeURIComponent(req.params.publicId);
        await cloudinary.uploader.destroy(publicId, { resource_type: 'auto' });

        task.attachments = task.attachments.filter(a => a.publicId !== publicId);
        await task.save();

        res.json({ message: 'Attachment deleted' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

export default router;
