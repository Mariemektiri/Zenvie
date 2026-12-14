import User from "../models/user.model.js";
import Gig from "../models/gig.model.js";
import Review from "../models/review.model.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import createError from "../utils/createError.js";

// Fields that other people may see on a public profile.
const PUBLIC_FIELDS = "username img country desc isSeller isCertifiedTherapist createdAt";

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(PUBLIC_FIELDS);
    if (!user) return next(createError(404, "User not found!"));
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

// Deletes the account and everything that only makes sense with it:
// the user's services (and their reviews), the reviews the user wrote
// (ratings are recalculated), and the user's conversations and messages.
// Orders are kept: they are also the other person's booking history.
export const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (req.userId !== userId) {
      return next(createError(403, "You can delete only your account!"));
    }
    const user = await User.findById(userId);
    if (!user) return next(createError(404, "User not found!"));

    const gigIds = (await Gig.find({ userId }).select("_id")).map((g) => g._id.toString());

    // Remove this user's ratings from other people's services.
    const written = await Review.find({ userId, gigId: { $nin: gigIds } });
    await Promise.all(
      written.map((r) =>
        Gig.updateOne({ _id: r.gigId }, { $inc: { totalStars: -r.star, starNumber: -1 } })
      )
    );

    const conversationIds = (
      await Conversation.find({ $or: [{ sellerId: userId }, { buyerId: userId }] }).select("id")
    ).map((c) => c.id);

    await Promise.all([
      Review.deleteMany({ $or: [{ userId }, { gigId: { $in: gigIds } }] }),
      Message.deleteMany({ conversationId: { $in: conversationIds } }),
      Conversation.deleteMany({ id: { $in: conversationIds } }),
      Gig.deleteMany({ userId }),
    ]);
    await user.deleteOne();

    res.clearCookie("accessToken").status(200).json({ message: "Account deleted." });
  } catch (err) {
    next(err);
  }
};
