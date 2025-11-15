const express = require("express");
const UserModel = require("../Models/userModel");
const Post = require('../Models/postModel');
const Comment = require('../Models/commentModel');
const router = express.Router();

// @route   GET api/users
// @desc    Get all users (for admin)
// @access  Private (Admin)
router.get('/', async (req, res) => {
    try {
        const users = await UserModel.find().select('-password');
        res.json(users);
    }
    catch (error) {
        console.log(error);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/users/:id
// @desc    Get user by ID (for admin)
// @access  Private (Admin)
router.get('/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
    }
    catch (error) {
        console.log(error);
        res.status(500).send("Server Error");
    }
});

// @route   DELETE api/users/:id
// @desc    Delete a user, their posts, and comments (for admin)
// @access  Private (Admin)
router.delete('/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Delete user's posts and comments
        await Post.deleteMany({ user: req.params.id });
        await Comment.deleteMany({ user: req.params.id });

        // Delete the user
        await user.deleteOne();

        res.json({ msg: 'User, posts, and comments removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/users/:id
// @desc    Update user role (for admin)
// @access  Private (Admin)
router.put('/:id', async (req, res) => {
    const { name, username, role } = req.body;

    // Build user object
    const userFields = {};
    if (name) userFields.name = name;
    if (username) userFields.username = username;
    if (role) userFields.role = role;

    try {
        let user = await UserModel.findById(req.params.id);

        if (!user) return res.status(404).json({ msg: 'User not found' });

        user = await UserModel.findByIdAndUpdate(
            req.params.id,
            { $set: userFields },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;