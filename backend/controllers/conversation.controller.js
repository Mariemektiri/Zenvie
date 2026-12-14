import Conversation from "../models/conversation.model.js";
import User from "../models/user.model.js";
import createError from "../utils/createError.js";

export const isMember = (conversation, userId) =>
  conversation.sellerId === userId || conversation.buyerId === userId;

// Loads a conversation and checks that the current user belongs to it.
export const findOwnConversation = async (id, userId) => {
  const conversation = await Conversation.findOne({ id });
  if (!conversation || !isMember(conversation, userId)) {
    throw createError(404, "Conversation not found!");
  }
  return conversation;
};

export const createConversation = async (req, res, next) => {
  try {
    const to = req.body.to;
    if (!to || to === req.userId) return next(createError(400, "Choose someone to write to."));

    const other = await User.findById(to);
    if (!other) return next(createError(404, "User not found!"));

    // The practitioner is the seller of the conversation.
    const sellerId = req.isSeller ? req.userId : to;
    const buyerId = req.isSeller ? to : req.userId;
    const id = sellerId + buyerId;

    const existing = await Conversation.findOne({ id });
    if (existing) return res.status(200).json(existing);

    const conversation = await new Conversation({
      id,
      sellerId,
      buyerId,
      readBySeller: req.userId === sellerId,
      readByBuyer: req.userId === buyerId,
    }).save();

    res.status(201).json(conversation);
  } catch (err) {
    next(err);
  }
};

export const updateConversation = async (req, res, next) => {
  try {
    const conversation = await findOwnConversation(req.params.id, req.userId);
    if (conversation.sellerId === req.userId) conversation.readBySeller = true;
    if (conversation.buyerId === req.userId) conversation.readByBuyer = true;
    await conversation.save();
    res.status(200).json(conversation);
  } catch (err) {
    next(err);
  }
};

export const getSingleConversation = async (req, res, next) => {
  try {
    res.status(200).json(await findOwnConversation(req.params.id, req.userId));
  } catch (err) {
    next(err);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      $or: [{ sellerId: req.userId }, { buyerId: req.userId }],
    }).sort({ updatedAt: -1 });
    res.status(200).json(conversations);
  } catch (err) {
    next(err);
  }
};
