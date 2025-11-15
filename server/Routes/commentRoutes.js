const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Comment = require('../Models/commentModel');
const Post = require('../Models/postModel');
const User = require('../Models/userModel');

// @route   GET api/comments/post/:postId
// @desc    Get all comments for a post
// @access  Public
router.get('/post/:postId', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .populate('user', ['name', 'username'])
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/comments/post/:postId
// @desc    Create a comment
// @access  Private
router.post('/post/:postId', auth, async (req, res) => {
    const { text } = req.body;

    try {
        const user = await User.findById(req.user.id).select('-password');
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        const newComment = new Comment({
            text,
            user: req.user.id,
            post: req.params.postId
        });

        const comment = await newComment.save();
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/comments/:id
// @desc    Delete a comment
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        const user = await User.findById(req.user.id);

        // Make sure user owns the comment or is an admin
        if (comment.user.toString() !== req.user.id && user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await comment.deleteOne();

        res.json({ msg: 'Comment removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
