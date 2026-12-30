const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const { requireAuth, applyRowScope, canAccessRow } = require('../middleware/auth');

// Get all contact submissions (authenticated + Row-Level Security)
router.get('/', requireAuth, async (req, res) => {
  try {
    const filter = applyRowScope(req);
    const contacts = await Contact.find(filter).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contact submissions', error: error.message });
  }
});

// Get single contact submission (authenticated + Row-Level Security)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact submission not found' });
    }
    if (!canAccessRow(req, contact.ownerId)) {
      return res.status(403).json({ message: 'Forbidden: You do not have access to this record.' });
    }
    res.json(contact);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contact submission', error: error.message });
  }
});

// Create contact submission (public)
router.post('/', async (req, res) => {
  try {
    let rawBody = req.body;
    if (typeof rawBody === 'string') {
      try {
        rawBody = JSON.parse(rawBody);
      } catch {
        return res.status(400).json({ message: 'Invalid JSON payload. Please submit valid form fields.' });
      }
    }
    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return res.status(400).json({ message: 'Request body must be a JSON object.' });
    }
    const body = { ...rawBody };
    if (!body.parentName && body.name) {
      body.parentName = body.name;
    }
    if (!body.areaOfInterest) {
      body.areaOfInterest = 'Course Enquiry';
    }
    const contact = new Contact(body);
    await contact.save();
    res.status(201).json({ message: 'Contact form submitted successfully', contact });
  } catch (error) {
    res.status(400).json({ message: 'Error submitting contact form', error: error.message });
  }
});

// Update contact status (authenticated + Row-Level Security)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const existing = await Contact.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Contact submission not found' });
    }
    if (!canAccessRow(req, existing.ownerId)) {
      return res.status(403).json({ message: 'Forbidden: You do not have access to update this record.' });
    }
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    res.json(contact);
  } catch (error) {
    res.status(400).json({ message: 'Error updating contact submission', error: error.message });
  }
});

// Delete contact submission (authenticated + Row-Level Security)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const existing = await Contact.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Contact submission not found' });
    }
    if (!canAccessRow(req, existing.ownerId)) {
      return res.status(403).json({ message: 'Forbidden: You do not have access to delete this record.' });
    }
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contact submission deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting contact submission', error: error.message });
  }
});

module.exports = router;
