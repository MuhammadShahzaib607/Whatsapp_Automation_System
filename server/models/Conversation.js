import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
    whatsappId: { type: String, required: true, unique: true },
    userName: { type: String, default: "WhatsApp User" },
    chatMode: { type: String, enum: ["bot", "agent"], default: "bot" },
    unseenCount: { type: Number, default: 0 },
    lastMessageAt: { type: Date, default: Date.now }
}, { timestamps: true });

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;