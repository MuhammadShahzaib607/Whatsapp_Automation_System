import express from 'express';
import { sendWhatsAppMessage, verifyWebhook, receiveMessage, sendAgentMessage } from '../controllers/whatsapp.js';
import { verifyToken } from '../utils/middlewares/verifyToken.js';

const router = express.Router();

router.post('/send', sendWhatsAppMessage);
router.post('/send-text', verifyToken, sendAgentMessage);
router.get('/webhook', verifyWebhook);
router.post('/webhook', receiveMessage);

export default router;