const express = require('express');
const router = express.Router();
const { queryAll, queryOne, execute, transaction } = require('../db/database');
const { generateSampleData } = require('../utils/sampleData');

/**
 * POST /api/customers/upload
 * Accept JSON array of customers, validate, upsert
 */
router.post('/upload', (req, res) => {
  try {
    const { customers } = req.body;

    if (!Array.isArray(customers) || customers.length === 0) {
      return res.status(400).json({ error: 'customers must be a non-empty array' });
    }

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    transaction(() => {
      for (const c of customers) {
        // Validate required fields
        if (!c.name || !c.last_purchase_date || c.purchase_count === undefined || c.total_spend === undefined) {
          skipped++;
          continue;
        }

        // Validate date
        const dateObj = new Date(c.last_purchase_date);
        if (isNaN(dateObj.getTime())) {
          skipped++;
          continue;
        }

        // Validate numbers
        const purchaseCount = parseInt(c.purchase_count, 10);
        const totalSpend = parseFloat(c.total_spend);
        if (isNaN(purchaseCount) || isNaN(totalSpend)) {
          skipped++;
          continue;
        }

        // Validate channel
        const validChannels = ['email', 'sms', 'whatsapp'];
        const channel = c.channel && validChannels.includes(c.channel.toLowerCase())
          ? c.channel.toLowerCase()
          : 'email';

        const email = c.email ? c.email.trim().toLowerCase() : null;

        // Check if email exists
        const existing = email ? queryOne('SELECT id FROM customers WHERE email = ?', [email]) : null;

        if (existing) {
          // Update
          execute(
            `UPDATE customers SET name=?, phone=?, last_purchase_date=?, purchase_count=?, total_spend=?, channel=? WHERE email=?`,
            [c.name.trim(), c.phone || null, c.last_purchase_date, purchaseCount, totalSpend, channel, email]
          );
          updated++;
        } else {
          // Insert
          execute(
            `INSERT INTO customers (name, email, phone, last_purchase_date, purchase_count, total_spend, channel) VALUES (?,?,?,?,?,?,?)`,
            [c.name.trim(), email, c.phone || null, c.last_purchase_date, purchaseCount, totalSpend, channel]
          );
          inserted++;
        }
      }
    });

    res.json({
      success: true,
      message: `Upload complete`,
      inserted,
      updated,
      skipped,
      total: inserted + updated
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload customers', details: err.message });
  }
});

/**
 * POST /api/customers/sample
 * Load sample data
 */
router.post('/sample', (req, res) => {
  try {
    const sampleCustomers = generateSampleData();

    transaction(() => {
      for (const c of sampleCustomers) {
        const existing = queryOne('SELECT id FROM customers WHERE email = ?', [c.email]);
        if (existing) {
          execute(
            `UPDATE customers SET name=?, phone=?, last_purchase_date=?, purchase_count=?, total_spend=?, channel=? WHERE email=?`,
            [c.name, c.phone, c.last_purchase_date, c.purchase_count, c.total_spend, c.channel, c.email]
          );
        } else {
          execute(
            `INSERT INTO customers (name, email, phone, last_purchase_date, purchase_count, total_spend, channel) VALUES (?,?,?,?,?,?,?)`,
            [c.name, c.email, c.phone, c.last_purchase_date, c.purchase_count, c.total_spend, c.channel]
          );
        }
      }
    });

    res.json({
      success: true,
      message: `Loaded ${sampleCustomers.length} sample customers`,
      count: sampleCustomers.length
    });
  } catch (err) {
    console.error('Sample data error:', err);
    res.status(500).json({ error: 'Failed to load sample data', details: err.message });
  }
});

/**
 * GET /api/customers
 * Return all customers ordered by created_at descending
 */
router.get('/', (req, res) => {
  try {
    const customers = queryAll('SELECT * FROM customers ORDER BY created_at DESC');
    res.json({ customers, total: customers.length });
  } catch (err) {
    console.error('Get customers error:', err);
    res.status(500).json({ error: 'Failed to fetch customers', details: err.message });
  }
});

/**
 * DELETE /api/customers
 * Delete all customers
 */
router.delete('/', (req, res) => {
  try {
    execute('DELETE FROM customers');
    res.json({ success: true, message: 'All customers deleted' });
  } catch (err) {
    console.error('Delete customers error:', err);
    res.status(500).json({ error: 'Failed to delete customers', details: err.message });
  }
});

module.exports = router;
