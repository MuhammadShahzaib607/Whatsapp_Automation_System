import axios from 'axios';
import dotenv from "dotenv";
import fs from 'fs';
import Conversation from '../models/Conversation.js';
import { Message } from '../models/Message.js';

dotenv.config();

const logToFile = (label, data) => {
    const timestamp = new Date().toISOString();
    const logData = typeof data === 'object' ? JSON.stringify(data, null, 2) : data;
    const logMessage = `[${timestamp}] [${label}]\n${logData}\n----------------------------------------\n`;
    try {
        fs.appendFileSync('../webhook.log', logMessage, 'utf8');
    } catch (e) {
        console.error("Failed to write to webhook.log:", e);
    }
};

const triggerWhatsAppReply = async (receiverNumber, userName, templateName) => {
    const url = `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    
    const data = {
        messaging_product: "whatsapp",
        to: receiverNumber,
        type: "template",
        template: {
            name: templateName,
            language: { code: "en" },
            components: [
                {
                    type: "body",
                    parameters: [
                        { type: "text", text: userName }
                    ]
                }
            ]
        }
    };

    logToFile('TRIGGER_SEND_START', { url, receiverNumber, templateName, data });

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        const successMsg = `[Success] Template "${templateName}" sent to ${receiverNumber}`;
        console.log(successMsg);
        logToFile('TRIGGER_SEND_SUCCESS', { message: successMsg, response: response.data });
    } catch (error) {
        const errorData = error.response?.data || error.message;
        console.error("[Meta API Error]:", errorData);
        logToFile('TRIGGER_SEND_ERROR', { error: errorData, status: error.response?.status });
    }
};

// 1. Manually testing route (via Postman/Frontend)
export const sendWhatsAppMessage = async (req, res) => {
    const { receiverNumber, userName } = req.body;

    if (!receiverNumber || !userName) {
        logToFile('MANUAL_SEND_BAD_REQUEST', { body: req.body });
        return res.status(400).json({ success: false, error: "Fields are required" });
    }

    const url = `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    
    const data = {
        messaging_product: "whatsapp",
        to: receiverNumber,
        type: "template",
        template: {
            name: "welcome_user",
            language: { code: "en" },
            components: [
                {
                    type: "body",
                    parameters: [
                        { type: "text", text: userName }
                    ]
                }
            ]
        }
    };

    logToFile('MANUAL_SEND_START', { url, receiverNumber, data });

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        logToFile('MANUAL_SEND_SUCCESS', response.data);

        return res.status(200).json({
            success: true,
            message: "WhatsApp message sent successfully!",
            metaResponse: response.data
        });
    } catch (error) {
        const errorData = error.response?.data || error.message;
        logToFile('MANUAL_SEND_ERROR', { error: errorData, status: error.response?.status });
        return res.status(error.response?.status || 500).json({
            success: false,
            error: errorData
        });
    }
};

// 2. Webhook Verification Route
export const verifyWebhook = (req, res) => {
    const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    logToFile('WEBHOOK_VERIFY_ATTEMPT', { query: req.query, expectedToken: VERIFY_TOKEN });

    if (mode && token) {
        if (mode === "subscribe" && token === VERIFY_TOKEN) {
            logToFile('WEBHOOK_VERIFY_SUCCESS', { challenge });
            return res.status(200).send(challenge);
        } else {
            logToFile('WEBHOOK_VERIFY_FAIL', { mode, token, expected: VERIFY_TOKEN });
            return res.sendStatus(403);
        }
    }
    logToFile('WEBHOOK_VERIFY_BAD_REQUEST', { query: req.query });
    return res.sendStatus(400);
};

// 3. Main Live Receiver Route
export const receiveMessage = async (req, res) => {
    try {
        const body = req.body;
        logToFile('WEBHOOK_RECEIVED', { headers: req.headers, body });

        if (body.object === "whatsapp_business_account") {
            const messageData = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
            const contactData = body.entry?.[0]?.changes?.[0]?.value?.contacts?.[0];

            if (messageData) {
                const userNumber = messageData.from;
                const userName = contactData?.profile?.name || "User";

                let rawMessage = "";
                let messageType = "text";

                if (messageData.type === "text") {
                    rawMessage = messageData.text?.body?.trim() || "";
                    messageType = "text";
                } else if (messageData.type === "button") {
                    rawMessage = messageData.button?.text?.trim() || "";
                    messageType = "button_reply";
                } else if (messageData.type === "interactive" && messageData.interactive?.button_reply) {
                    rawMessage = messageData.interactive.button_reply.title?.trim() || "";
                    messageType = "button_reply";
                }

                const userMessage = rawMessage.toLowerCase();

                const incomingLog = `Incoming -> From ${userName} (${userNumber}): "${rawMessage}"`;
                console.log(incomingLog);
                logToFile('WEBHOOK_MESSAGE_PARSED', { userName, userNumber, userMessage: rawMessage, messageType: messageData.type });

                let existingConversation = await Conversation.findOne({ whatsappId: userNumber });
                if (!existingConversation) {
                    existingConversation = await Conversation.create({ whatsappId: userNumber, userName: userName });
                }

                await Message.create({
                    conversationId: existingConversation._id,
                    whatsappMessageId: messageData.id,
                    sender: "user",
                    messageType: messageType,
                    messageBody: rawMessage
                });

                if (rawMessage === "Talk To Agent") {
                    existingConversation.chatMode = "agent";
                    await existingConversation.save();

                    const url = `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
                    const data = {
                        messaging_product: "whatsapp",
                        to: userNumber,
                        type: "text",
                        text: { body: "Our agent will connect with you shortly. Type 'bot' anytime to switch back to the automated assistant." }
                    };

                    try {
                        const response = await axios.post(url, data, {
                            headers: {
                                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                                'Content-Type': 'application/json'
                            }
                        });
                        logToFile('AGENT_HANDOFF_SEND_SUCCESS', response.data);

                        await Message.create({
                            conversationId: existingConversation._id,
                            sender: "bot",
                            messageType: "text",
                            messageBody: "Our agent will connect with you shortly."
                        });
                    } catch (error) {
                        const errorData = error.response?.data || error.message;
                        logToFile('AGENT_HANDOFF_SEND_ERROR', { error: errorData });
                    }

                    return res.status(200).send("EVENT_RECEIVED");
                }

if (/^bot$/i.test(rawMessage)) {
    existingConversation.chatMode = "bot";
    await existingConversation.save();

    const url = `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const data = {
        messaging_product: "whatsapp",
        to: userNumber,
        type: "text",
        text: { body: "You're now back with our bot assistant. Type 'menu' to see our services." }
    };

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        logToFile('BOT_HANDOFF_SEND_SUCCESS', response.data);

        await Message.create({
            conversationId: existingConversation._id,
            sender: "bot",
            messageType: "text",
            messageBody: "You're now back with our bot assistant. Type 'menu' to see our services."
        });
    } catch (error) {
        const errorData = error.response?.data || error.message;
        logToFile('BOT_HANDOFF_SEND_ERROR', { error: errorData });
    }

    return res.status(200).send("EVENT_RECEIVED");
}

                if (existingConversation.chatMode === "agent") {
                        existingConversation.unseenCount += 1;
    await existingConversation.save();

    logToFile('CHAT_MODE_AGENT_SKIP', { userNumber, userMessage: rawMessage });
    return res.status(200).send("EVENT_RECEIVED");
                }

                let matchedTemplate = null;

                if (/^(hi|hello|hey|hola)\b/i.test(userMessage)) {
                    matchedTemplate = "welcome_user";
                }

                else if (rawMessage === "Website Developer" || rawMessage === "Website Development") {
                    matchedTemplate = "website_development_service";
                }
                else if (rawMessage === "Digital Marketing") {
                    matchedTemplate = "digital_marketing_service";
                }
                else if (rawMessage === "Graphic Designing") {
                    matchedTemplate = "graphic_designing_service";
                }

                else if (/\b(service|services|price|tell|product|cost|pricing|package|quote|rate|charges|offer|interested|want|menu)\b/i.test(userMessage)) {
                    matchedTemplate = "our_services_overview";
                }

                if (matchedTemplate) {
                    logToFile('TRIGGER_REPLY_CONDITION_MET', { userNumber, userMessage: rawMessage, matchedTemplate });
                    triggerWhatsAppReply(userNumber, userName, matchedTemplate);
                } else {
                    logToFile('TRIGGER_REPLY_CONDITION_NOT_MET', { userMessage: rawMessage });
                }
            } else {
                logToFile('WEBHOOK_NO_MESSAGE_DATA', { changes: body.entry?.[0]?.changes });
            }

            return res.status(200).send("EVENT_RECEIVED");
        } else {
            logToFile('WEBHOOK_OBJECT_MISMATCH', { object: body.object });
            return res.sendStatus(404);
        }
    } catch (error) {
        console.error("[Webhook Receiver Error]:", error);
        logToFile('WEBHOOK_RECEIVER_ERROR', { error: error.message, stack: error.stack });
        return res.sendStatus(500);
    }
};

export const sendAgentMessage = async (req, res) => {
    const { receiverNumber, message } = req.body;

    if (!receiverNumber || !message) {
        return res.status(400).json({ success: false, error: "receiverNumber and message are required" });
    }

    const url = `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const data = {
        messaging_product: "whatsapp",
        to: receiverNumber,
        type: "text",
        text: { body: message }
    };

    logToFile('AGENT_SEND_START', { url, receiverNumber, data });

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        logToFile('AGENT_SEND_SUCCESS', response.data);

        let conversation = await Conversation.findOne({ whatsappId: receiverNumber });
        if (!conversation) {
            conversation = await Conversation.create({ whatsappId: receiverNumber, userName: userName || "WhatsApp User" });
        }

        await Message.create({
            conversationId: conversation._id,
            whatsappMessageId: response.data?.messages?.[0]?.id,
            sender: "agent",
            agentId: req.user?.id || null,
            messageType: "text",
            messageBody: message
        });

        return res.status(200).json({
            success: true,
            message: "Message sent successfully!",
            metaResponse: response.data
        });
    } catch (error) {
        const errorData = error.response?.data || error.message;
        logToFile('AGENT_SEND_ERROR', { error: errorData, status: error.response?.status });
        return res.status(error.response?.status || 500).json({
            success: false,
            error: errorData
        });
    }
};