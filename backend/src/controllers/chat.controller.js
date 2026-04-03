import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { catchAsync, AppError } from '../middlewares/errorHandler.js';

export const getConversations = catchAsync(async (req, res, next) => {
  const conversations = await Conversation.find({ participants: req.user.id })
    .populate('participants', 'fullName avatar')
    .populate('lastMessage')
    .sort({ updatedAt: -1 });

  res.status(200).json({ success: true, data: { conversations } });
});

export const getMessages = catchAsync(async (req, res, next) => {
  const { conversationId } = req.params;
  const conversation = await Conversation.findById(conversationId);
  if (!conversation || !conversation.participants.includes(req.user.id)) {
    return next(new AppError('Conversation not found', 404));
  }
  
  const messages = await Message.find({ conversationId })
    .populate('senderId', 'fullName avatar')
    .sort('createdAt');
    
  res.status(200).json({ success: true, data: { messages } });
});

export const sendMessageREST = catchAsync(async (req, res, next) => {
  const { receiverId, message } = req.body;
  const senderId = req.user.id;

  let conversation = await Conversation.findOne({
    participants: { $all: [senderId, receiverId] }
  });

  if (!conversation) {
    conversation = await Conversation.create({ participants: [senderId, receiverId] });
  }

  const newMessage = await Message.create({
    senderId,
    receiverId,
    conversationId: conversation._id,
    message
  });

  conversation.lastMessage = newMessage._id;
  await conversation.save();

  // Retrieve io instance
  const io = req.app.get('io');
  if (io) {
    io.to(conversation._id.toString()).emit('receive_message', newMessage);
    io.to(receiverId).emit('new_notification', { type: 'message', from: senderId });
  }

  res.status(201).json({ success: true, data: { message: newMessage, conversationId: conversation._id } });
});

export const markAsRead = catchAsync(async (req, res, next) => {
  const { conversationId } = req.params;
  await Message.updateMany(
    { conversationId, receiverId: req.user.id, readStatus: false },
    { $set: { readStatus: true } }
  );
  
  res.status(200).json({ success: true, message: 'Messages marked as read' });
});
