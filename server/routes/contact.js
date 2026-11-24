import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { sendEmail } from '../services/email.js';

const router = Router();
const fallbackContacts = [];
const fallbackSubscribers = new Set();

// POST /api/contact — Save customer inquiry & notify support email
router.post('/', async (req, res) => {
  try {
    const { name, email, phone = '', orderNumber = '', subject = 'General Inquiry', message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const cleanRecord = {
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().toLowerCase().slice(0, 160),
      phone: String(phone).trim().slice(0, 30),
      order_number: String(orderNumber).trim().slice(0, 60),
      subject: String(subject).trim().slice(0, 160),
      message: String(message).trim().slice(0, 3000),
      status: 'new',
    };

    const { error } = await supabase.from('contact_messages').insert(cleanRecord);
    if (error) {
      fallbackContacts.push({ ...cleanRecord, created_at: new Date().toISOString() });
    }

    // Notify admin email if configured
    const supportEmail = process.env.SMTP_USER || process.env.ADMIN_EMAIL;
    if (supportEmail) {
      sendEmail({
        to: supportEmail,
        subject: `[Contact] ${cleanRecord.subject} — ${cleanRecord.name}`,
        html: `
          <h3>New Contact Inquiry on KavyStore</h3>
          <p><strong>Name:</strong> ${cleanRecord.name}</p>
          <p><strong>Email:</strong> ${cleanRecord.email}</p>
          <p><strong>Phone:</strong> ${cleanRecord.phone || '—'}</p>
          <p><strong>Order #:</strong> ${cleanRecord.order_number || '—'}</p>
          <p><strong>Message:</strong><br/>${cleanRecord.message.replace(/\n/g, '<br/>')}</p>
        `,
        logTitle: 'CONTACT INQUIRY',
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent to our customer care team.',
    });
  } catch (err) {
    console.error('[Contact] Error:', err.message);
    res.status(500).json({ error: 'Failed to submit contact form' });
  }
});

// POST /api/contact/newsletter — Newsletter subscription
router.post('/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const { error } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email: normalizedEmail, is_active: true }, { onConflict: 'email' });

    if (error) {
      fallbackSubscribers.add(normalizedEmail);
    }

    res.status(201).json({
      success: true,
      message: 'Subscribed successfully! Welcome to KavyStore.',
    });
  } catch (err) {
    console.error('[Newsletter] Error:', err.message);
    res.status(500).json({ error: 'Failed to subscribe' });
  }
});

export default router;
