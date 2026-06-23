const express = require('express');
const router = express.Router();
const { queryAll, queryOne, execute, transaction } = require('../db/database');
const { calculateRFM } = require('../utils/rfm');

/**
 * POST /api/segments/calculate
 * Recalculate RFM scores for all customers and update database
 */
router.post('/calculate', (req, res) => {
  try {
    const customers = queryAll('SELECT * FROM customers');

    if (customers.length === 0) {
      return res.status(400).json({ error: 'No customers found. Please upload customer data first.' });
    }

    transaction(() => {
      for (const customer of customers) {
        const scored = calculateRFM(customer);
        execute(
          `UPDATE customers SET
            recency_score=?, frequency_score=?, monetary_score=?, rfm_score=?, segment=?
          WHERE id=?`,
          [scored.recency_score, scored.frequency_score, scored.monetary_score, scored.rfm_score, scored.segment, customer.id]
        );
      }
    });

    // Fetch updated customers
    const updatedCustomers = queryAll('SELECT * FROM customers ORDER BY rfm_score DESC');

    // Build summary
    const summary = buildSegmentSummary(updatedCustomers);

    res.json({
      success: true,
      message: `RFM scores calculated for ${updatedCustomers.length} customers`,
      customers: updatedCustomers,
      summary
    });
  } catch (err) {
    console.error('Calculate segments error:', err);
    res.status(500).json({ error: 'Failed to calculate segments', details: err.message });
  }
});

/**
 * GET /api/segments/summary
 * Return segment summary with counts, percentages, avg RFM, retention rate
 */
router.get('/summary', (req, res) => {
  try {
    const customers = queryAll('SELECT * FROM customers');

    if (customers.length === 0) {
      return res.json({
        total: 0,
        segments: {},
        retentionRate: 0,
        avgRfmScore: 0
      });
    }

    const summary = buildSegmentSummary(customers);
    res.json(summary);
  } catch (err) {
    console.error('Get segment summary error:', err);
    res.status(500).json({ error: 'Failed to get segment summary', details: err.message });
  }
});

/**
 * Helper: Build segment summary from customer list
 */
function buildSegmentSummary(customers) {
  const total = customers.length;
  const segmentNames = ['Champions', 'Loyal Customers', 'At Risk', 'Needs Attention', 'Lost', 'Unsegmented'];

  const segments = {};
  for (const seg of segmentNames) {
    const segCustomers = customers.filter(c => c.segment === seg);
    const count = segCustomers.length;
    const avgRfm = count > 0
      ? Math.round((segCustomers.reduce((sum, c) => sum + (c.rfm_score || 0), 0) / count) * 10) / 10
      : 0;

    segments[seg] = {
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
      avgRfmScore: avgRfm,
      customers: segCustomers
    };
  }

  const retainedCount = (segments['Champions']?.count || 0) + (segments['Loyal Customers']?.count || 0);
  const retentionRate = total > 0 ? Math.round((retainedCount / total) * 1000) / 10 : 0;
  const totalRfm = customers.reduce((sum, c) => sum + (c.rfm_score || 0), 0);
  const avgRfmScore = total > 0 ? Math.round((totalRfm / total) * 10) / 10 : 0;

  return {
    total,
    segments,
    retentionRate,
    avgRfmScore
  };
}

module.exports = router;
