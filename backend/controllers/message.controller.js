import Message from "../models/message.model.js";
import createError from "../utils/createError.js";
import { findOwnConversation } from "./conversation.controller.js";
import { emitToConversation } from "../socket.js";

export const createMessage = async (req, res, next) => {
  try {
    const desc = req.body.desc?.trim();
    if (!desc) return next(createError(400, "Message can't be empty."));

    const conversation = await findOwnConversation(req.body.conversationId, req.userId);
    const message = await new Message({
      conversationId: conversation.id,
      userId: req.userId,
      desc,
    }).save();

    // The sender has read it; the other person has not.
    conversation.readBySeller = conversation.sellerId === req.userId;
    conversation.readByBuyer = conversation.buyerId === req.userId;
    conversation.lastMessage = desc;
    await conversation.save();

    emitToConversation(conversation.id, "new-message", message);
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const conversation = await findOwnConversation(req.params.id, req.userId);
    const messages = await Message.find({ conversationId: conversation.id }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    next(err);
  }
};
