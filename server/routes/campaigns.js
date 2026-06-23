const express = require('express');
const router = express.Router();
const { queryAll, queryOne, execute } = require('../db/database');

/**
 * GET /api/campaigns
 * Return all campaigns ordered by created_at descending
 */
router.get('/', (req, res) => {
  try {
    const campaigns = queryAll('SELECT * FROM campaigns ORDER BY created_at DESC');
    res.json({ campaigns, total: campaigns.length });
  } catch (err) {
    console.error('Get campaigns error:', err);
    res.status(500).json({ error: 'Failed to fetch campaigns', details: err.message });
  }
});

/**
 * POST /api/campaigns
 * Create a new campaign (draft or sent)
 */
router.post('/', (req, res) => {
  try {
    const { name, segment_target, channel, subject, body, status, sent_count, open_rate } = req.body;

    if (!name || !segment_target || !channel || !body) {
      return res.status(400).json({ error: 'name, segment_target, channel, and body are required' });
    }

    const result = execute(
      `INSERT INTO campaigns (name, segment_target, channel, subject, body, status, sent_count, open_rate)
       VALUES (?,?,?,?,?,?,?,?)`,
      [
        name.trim(),
        segment_target,
        channel,
        subject || null,
        body,
        status || 'draft',
        sent_count || 0,
        open_rate || 0
      ]
    );

    const campaign = queryOne('SELECT * FROM campaigns WHERE id = ?', [result.lastInsertRowid]);

    res.status(201).json({
      success: true,
      message: status === 'sent' ? 'Campaign sent successfully' : 'Campaign saved as draft',
      campaign
    });
  } catch (err) {
    console.error('Create campaign error:', err);
    res.status(500).json({ error: 'Failed to create campaign', details: err.message });
  }
});

/**
 * PUT /api/campaigns/:id/send
 * Update status to sent, set sent_count and open_rate
 */
router.put('/:id/send', (req, res) => {
  try {
    const { id } = req.params;
    const { sent_count, open_rate } = req.body;

    const campaign = queryOne('SELECT * FROM campaigns WHERE id = ?', [parseInt(id)]);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Calculate sent_count from segment if not provided
    let finalSentCount = sent_count;
    if (!finalSentCount) {
      if (campaign.segment_target === 'All') {
        const row = queryOne('SELECT COUNT(*) as cnt FROM customers');
        finalSentCount = row ? row.cnt : 0;
      } else {
        const row = queryOne('SELECT COUNT(*) as cnt FROM customers WHERE segment = ?', [campaign.segment_target]);
        finalSentCount = row ? row.cnt : 0;
      }
    }

    // Random open rate between 25-55% if not provided
    const finalOpenRate = open_rate !== undefined ? open_rate : Math.round((Math.random() * 30 + 25) * 10) / 10;

    execute(
      `UPDATE campaigns SET status='sent', sent_count=?, open_rate=? WHERE id=?`,
      [finalSentCount, finalOpenRate, parseInt(id)]
    );

    const updatedCampaign = queryOne('SELECT * FROM campaigns WHERE id = ?', [parseInt(id)]);

    res.json({
      success: true,
      message: 'Campaign sent successfully',
      campaign: updatedCampaign
    });
  } catch (err) {
    console.error('Send campaign error:', err);
    res.status(500).json({ error: 'Failed to send campaign', details: err.message });
  }
});

module.exports = router;
