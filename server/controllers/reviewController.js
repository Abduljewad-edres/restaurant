import Review from '../models/Review.js';

export const getReviews = async (req, res, next) => {
  try {
    const filter = { isHidden: false };
    if (req.query.approved === 'true') filter.isApproved = true;
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(50);
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    res.json({ success: true, data: reviews, averageRating: avg.toFixed(1) });
  } catch (error) { next(error); }
};

export const createReview = async (req, res, next) => {
  try {
    const { rating, comment, orderId } = req.body;
    const review = await Review.create({
      customer: req.user._id,
      customerName: req.user.name,
      rating,
      comment,
      order: orderId,
    });
    res.status(201).json({ success: true, data: review });
  } catch (error) { next(error); }
};

export const moderateReview = async (req, res, next) => {
  try {
    const { isApproved, isHidden } = req.body;
    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved, isHidden }, { new: true });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (error) { next(error); }
};
