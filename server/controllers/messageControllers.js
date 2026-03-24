import Message from '../models/messageModel.js';
import user from '../models/userModel.js';
import Chat from '../models/chatModel.js';
export const sendMessage = async (req, res) => {
  const { chatId, message } = req.body;
  try {
    let msg = await Message.create({ sender: req.rootUserId, message, chatId });
    msg = await (
      await msg.populate('sender', 'name profilePic email')
    ).populate({
      path: 'chatId',
      select: 'chatName isGroup users',
      model: 'Chat',
      populate: {
        path: 'users',
        select: 'name email profilePic',
        model: 'User',
      },
    });
    await Chat.findByIdAndUpdate(chatId, {
      latestMessage: msg._id,
    });
    res.status(200).send(msg);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error });
  }
};
export const getMessages = async (req, res) => {
  const { chatId } = req.params;
  try {
    let messages = await Message.find({ chatId })
      .populate({
        path: 'sender',
        model: 'User',
        select: 'name profilePic email',
      })
      .populate({
        path: 'chatId',
        model: 'Chat',
      });

    res.status(200).json(messages);
  } catch (error) {
    res.sendStatus(500).json({ error: error });
    console.log(error);
  }
};
// add or update reaction
export const reactToMessage = async (req, res) => {
  try {
    const { messageId, emoji } = req.body;
    const userId = req.user._id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ msg: "Message not found" });
    }

    // 🔍 check if user already reacted
    const existingReaction = message.reactions.find(
      (r) => r.user.toString() === userId.toString()
    );

    if (existingReaction) {
      // ✅ toggle remove if same emoji
      if (existingReaction.emoji === emoji) {
        message.reactions = message.reactions.filter(
          (r) => r.user.toString() !== userId.toString()
        );
      } else {
        // 🔁 update emoji
        existingReaction.emoji = emoji;
      }
    } else {
      // ➕ add new reaction
      message.reactions.push({
        user: userId,
        emoji,
      });
    }

    await message.save();

    // 🔥 populate (important for frontend)
    const updatedMessage = await Message.findById(messageId)
      .populate("sender", "name profilePic email")
      .populate({
        path: "chatId",
        populate: {
          path: "users",
          select: "name email profilePic",
        },
      });

    res.status(200).json(updatedMessage);

  } catch (error) {
    console.error("Reaction Error:", error);
    res.status(500).json({ msg: "Server error" });
  }
};