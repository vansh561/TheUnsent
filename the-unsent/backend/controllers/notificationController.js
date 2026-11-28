const Notification = require('../models/Notification');

// GET /api/notifications
exports.list = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(50).populate('sender', 'name');
    res.json({ notifications, unread: notifications.filter((n) => !n.read).length });
  } catch (err) { next(err); }
};

// PUT /api/notifications/:id/read
exports.markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { read: true }, { new: true });
    if (!n) { res.status(404); throw new Error('Notification not found'); }
    res.json(n);
  } catch (err) { next(err); }
};
