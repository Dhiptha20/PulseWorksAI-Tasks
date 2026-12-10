import { Router } from 'express';
import Workspace from '../models/Workspace.js';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import requiredAuth from '../middlewares/auth.js';

const router = Router();

// Get all workspaces for the user
router.get('/', requiredAuth, async (req, res) => {
    try {
        const workspaces = await Workspace.find({ 'members.user': req.user.userId }).populate('members.user', 'name email role');
        res.json(workspaces);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create workspace (creator becomes admin)
router.post('/', requiredAuth, async (req, res) => {
    const { name, description } = req.body;
    if (!name || name.trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    try {
        const workspace = await Workspace.create({
            name: name.trim(),
            description: description?.trim() || '',
            createdBy: req.user.userId,
            members: [{ user: req.user.userId, role: 'admin' }]
        });
        res.status(201).json(workspace);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add member to workspace (admin only)
router.post('/:id/members', requiredAuth, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

        // Only admin can add members
        const callerMember = workspace.members.find(m => m.user.toString() === req.user.userId.toString());
        if (!callerMember || callerMember.role !== 'admin') {
            return res.status(403).json({ message: 'Only admin can add members' });
        }

        // Validate user exists with email and password
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ message: 'User with this email not found' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid password' });
        }

        // Check if already a member
        const alreadyMember = workspace.members.find(m => m.user.toString() === user._id.toString());
        if (alreadyMember) {
            return res.status(400).json({ message: 'User is already a member' });
        }

        workspace.members.push({ user: user._id, role: 'member' });
        await workspace.save();

        const populated = await Workspace.findById(workspace._id).populate('members.user', 'name email role');
        res.status(201).json({ message: 'Member added', workspace: populated });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update workspace
router.put('/:id', requiredAuth, async (req, res) => {
    const { name, description } = req.body;
    try {
        const workspace = await Workspace.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.user.userId },
            { $set: { name: name?.trim(), description: description?.trim() } },
            { new: true }
        );
        if (!workspace) return res.status(404).json({ message: 'Workspace not found.' });
        res.json(workspace);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete workspace
router.delete('/:id', requiredAuth, async (req, res) => {
    try {
        const workspace = await Workspace.findOneAndDelete({ _id: req.params.id, createdBy: req.user.userId });
        if (!workspace) return res.status(404).json({ message: 'Workspace not found.' });
        res.json({ message: 'Workspace deleted.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
