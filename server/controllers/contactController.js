import ContactMessage from '../models/ContactMessage.js';

// @desc  Submit a contact message (public)
// @route POST /api/contact
export const submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email and message are required' });
    }

    const doc = await ContactMessage.create({
      name,
      email,
      subject: subject || 'No Subject',
      message,
      user: req.user?._id,          // attach user if logged in
    });

    // Real-time notification to admin dashboard
    req.io?.emit('newContactMessage', {
      _id: doc._id,
      name: doc.name,
      email: doc.email,
      subject: doc.subject,
      createdAt: doc.createdAt,
    });

    res.status(201).json({ success: true, message: 'Message sent successfully', data: doc });
  } catch (error) {
    next(error);
  }
};

// @desc  Get all messages (admin/manager)
// @route GET /api/contact
export const getMessages = async (req, res, next) => {
  try {
    const { isRead, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (isRead === 'true')  filter.isRead = true;
    if (isRead === 'false') filter.isRead = false;

    const skip = (Number(page) - 1) * Number(limit);
    const [messages, total, unreadCount] = await Promise.all([
      ContactMessage.find(filter)
        .populate('user', 'name email')
        .populate('repliedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      ContactMessage.countDocuments(filter),
      ContactMessage.countDocuments({ isRead: false }),
    ]);

    res.json({ success: true, data: messages, total, unreadCount });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single message
// @route GET /api/contact/:id
export const getMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findById(req.params.id)
      .populate('user', 'name email')
      .populate('repliedBy', 'name');

    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });

    // Auto-mark as read when opened
    if (!msg.isRead) {
      msg.isRead = true;
      await msg.save();
    }

    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
};

// @desc  Mark as read / unread
// @route PATCH /api/contact/:id/read
export const markRead = async (req, res, next) => {
  try {
    const { isRead = true } = req.body;
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead },
      { new: true }
    );
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
};

// @desc  Reply to message (saves reply text)
// @route PATCH /api/contact/:id/reply
export const replyMessage = async (req, res, next) => {
  try {
    const { reply } = req.body;
    if (!reply?.trim()) {
      return res.status(400).json({ success: false, message: 'Reply text is required' });
    }

    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      {
        reply,
        isReplied: true,
        repliedAt: new Date(),
        repliedBy: req.user._id,
        isRead: true,
      },
      { new: true }
    ).populate('repliedBy', 'name');

    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
};

// @desc  Delete message
// @route DELETE /api/contact/:id
export const deleteMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc  Bulk mark all as read
// @route PATCH /api/contact/mark-all-read
export const markAllRead = async (req, res, next) => {
  try {
    await ContactMessage.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All messages marked as read' });
  } catch (error) {
    next(error);
  }
};
