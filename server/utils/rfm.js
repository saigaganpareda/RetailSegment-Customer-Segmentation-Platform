/**
 * RFM (Recency, Frequency, Monetary) Scoring Logic
 */

/**
 * Calculate Recency Score based on days since last purchase
 * @param {string} lastPurchaseDate - ISO date string
 * @returns {number} score 1-5
 */
function calculateRecencyScore(lastPurchaseDate) {
  const now = new Date();
  const lastDate = new Date(lastPurchaseDate);
  const diffMs = now - lastDate;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 30) return 5;
  if (diffDays <= 60) return 4;
  if (diffDays <= 90) return 3;
  if (diffDays <= 180) return 2;
  return 1;
}

/**
 * Calculate Frequency Score based on purchase count
 * @param {number} purchaseCount
 * @returns {number} score 1-5
 */
function calculateFrequencyScore(purchaseCount) {
  if (purchaseCount > 20) return 5;
  if (purchaseCount >= 11) return 4;
  if (purchaseCount >= 6) return 3;
  if (purchaseCount >= 3) return 2;
  return 1;
}

/**
 * Calculate Monetary Score based on total spend
 * @param {number} totalSpend
 * @returns {number} score 1-5
 */
function calculateMonetaryScore(totalSpend) {
  if (totalSpend > 5000) return 5;
  if (totalSpend >= 2001) return 4;
  if (totalSpend >= 1001) return 3;
  if (totalSpend >= 501) return 2;
  return 1;
}

/**
 * Assign segment based on total RFM score
 * @param {number} rfmScore - sum of R + F + M (max 15)
 * @returns {string} segment name
 */
function assignSegment(rfmScore) {
  if (rfmScore >= 13) return 'Champions';
  if (rfmScore >= 10) return 'Loyal Customers';
  if (rfmScore >= 7) return 'At Risk';
  if (rfmScore >= 4) return 'Needs Attention';
  return 'Lost';
}

/**
 * Calculate full RFM scores for a customer object
 * @param {Object} customer
 * @returns {Object} customer with RFM scores and segment
 */
function calculateRFM(customer) {
  const recencyScore = calculateRecencyScore(customer.last_purchase_date);
  const frequencyScore = calculateFrequencyScore(customer.purchase_count);
  const monetaryScore = calculateMonetaryScore(customer.total_spend);
  const rfmScore = recencyScore + frequencyScore + monetaryScore;
  const segment = assignSegment(rfmScore);

  return {
    ...customer,
    recency_score: recencyScore,
    frequency_score: frequencyScore,
    monetary_score: monetaryScore,
    rfm_score: rfmScore,
    segment
  };
}

module.exports = {
  calculateRecencyScore,
  calculateFrequencyScore,
  calculateMonetaryScore,
  assignSegment,
  calculateRFM
};
