/**
 * AI-Based Blood Request Prioritization Service
 * Computes an explainable triage score (0 - 100) based on clinical severity,
 * time window, blood group rarity, volume demand, and condition keywords.
 */

const RARITY_SCORES = {
  'AB-': 20, // Extreme rarity (<1%)
  'B-': 17,  // Very rare (~1.5%)
  'O-': 16,  // Universal donor, heavy systemic deficit (~6%)
  'A-': 13,  // Rare (~6%)
  'AB+': 8,  // Universal recipient
  'B+': 7,   // Common (~8.5%)
  'A+': 5,   // Very common (~35%)
  'O+': 5    // Very common (~37%)
};

const CRITICAL_KEYWORDS = [
  'trauma', 'hemorrhage', 'accident', 'icu', 'surgery', 'bleeding',
  'maternal', 'post-partum', 'pediatric', 'shock', 'cardiac', 'cancer',
  'leukemia', 'aneurysm', 'rupture', 'transplant'
];

function calculateAIPriority({
  urgencyLevel = 'Medium',
  bloodGroup = 'O+',
  requiredWithinHours = 24,
  unitsRequested = 1,
  patientCondition = ''
}) {
  let score = 0;
  const rationale = [];
  const factors = {
    urgencyBase: 0,
    timeCriticality: 0,
    bloodRarity: 0,
    volumeDemand: 0,
    conditionModifier: 0
  };

  // 1. Urgency Level Base
  const urgency = urgencyLevel.toLowerCase();
  if (urgency === 'critical') {
    factors.urgencyBase = 40;
    rationale.push('Clinical urgency classified as Critical (+40 pts)');
  } else if (urgency === 'urgent') {
    factors.urgencyBase = 25;
    rationale.push('Clinical urgency classified as Urgent (+25 pts)');
  } else if (urgency === 'medium') {
    factors.urgencyBase = 15;
    rationale.push('Clinical urgency classified as Medium (+15 pts)');
  } else {
    factors.urgencyBase = 5;
    rationale.push('Clinical urgency classified as Standard/Low (+5 pts)');
  }
  score += factors.urgencyBase;

  // 2. Time Window Criticality
  const hours = Math.max(0.5, parseFloat(requiredWithinHours) || 24);
  if (hours <= 2) {
    factors.timeCriticality = 25;
    rationale.push(`Urgent transfusion deadline: < ${hours}h (+25 pts)`);
  } else if (hours <= 6) {
    factors.timeCriticality = 18;
    rationale.push(`Tight delivery window: < ${hours}h (+18 pts)`);
  } else if (hours <= 12) {
    factors.timeCriticality = 12;
    rationale.push(`Required within ${hours}h (+12 pts)`);
  } else if (hours <= 24) {
    factors.timeCriticality = 6;
    rationale.push(`Required within 24h (+6 pts)`);
  } else {
    factors.timeCriticality = 2;
    rationale.push(`Extended timeframe > 24h (+2 pts)`);
  }
  score += factors.timeCriticality;

  // 3. Blood Group Rarity
  const rarityPts = RARITY_SCORES[bloodGroup.toUpperCase()] || 6;
  factors.bloodRarity = rarityPts;
  if (rarityPts >= 15) {
    rationale.push(`High scarcity blood group ${bloodGroup} (+${rarityPts} pts)`);
  } else {
    rationale.push(`Standard prevalence blood group ${bloodGroup} (+${rarityPts} pts)`);
  }
  score += factors.bloodRarity;

  // 4. Volume Requested
  const units = parseInt(unitsRequested, 10) || 1;
  if (units >= 4) {
    factors.volumeDemand = 10;
    rationale.push(`High volume requirement (${units} units, MTP protocol) (+10 pts)`);
  } else if (units >= 2) {
    factors.volumeDemand = 5;
    rationale.push(`Multi-unit request (${units} units) (+5 pts)`);
  } else {
    factors.volumeDemand = 2;
    rationale.push(`Single unit request (+2 pts)`);
  }
  score += factors.volumeDemand;

  // 5. Patient Condition Keywords
  const conditionLower = (patientCondition || '').toLowerCase();
  const matchedKeywords = CRITICAL_KEYWORDS.filter(kw => conditionLower.includes(kw));
  if (matchedKeywords.length > 0) {
    factors.conditionModifier = Math.min(10, matchedKeywords.length * 3);
    rationale.push(`Clinical condition tags [${matchedKeywords.slice(0, 3).join(', ')}] (+${factors.conditionModifier} pts)`);
    score += factors.conditionModifier;
  }

  // Bound score strictly between 5 and 100
  const finalScore = Math.min(100, Math.max(5, Math.round(score)));

  let tier = 'Low';
  let badgeColor = 'blue';
  if (finalScore >= 85) {
    tier = 'Critical';
    badgeColor = 'red';
  } else if (finalScore >= 65) {
    tier = 'High';
    badgeColor = 'orange';
  } else if (finalScore >= 40) {
    tier = 'Medium';
    badgeColor = 'yellow';
  } else {
    tier = 'Low';
    badgeColor = 'green';
  }

  return {
    score: finalScore,
    tier,
    badgeColor,
    rationale,
    factors
  };
}

module.exports = {
  calculateAIPriority,
  RARITY_SCORES
};
