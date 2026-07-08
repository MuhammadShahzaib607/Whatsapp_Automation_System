import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    whatsappMessageId: { type: String },
    sender: { type: String, enum: ["user", "bot", "agent"], required: true },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', default: null },
    messageType: { type: String, enum: ["text", "button_reply", "template", "image"], default: "text" },
    messageBody: { type: String, required: true },
    status: { type: String, enum: ["sent", "delivered", "read"], default: "sent" }
}, { timestamps: true });

export const Message = mongoose.model('Message', messageSchema);