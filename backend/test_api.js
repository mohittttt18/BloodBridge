/**
 * Automated Verification & Test Suite for BloodBridge
 */

const request = require('http');
const app = require('./src/server');
const db = require('./src/config/database');
const { calculateAIPriority } = require('./src/services/aiPrioritizationService');
const { matchDonors } = require('./src/services/donorMatchingService');

let server;
const PORT = 5001;

function apiCall(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const options = {
      hostname: '127.0.0.1',
      port: PORT,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(body && { 'Content-Length': Buffer.byteLength(postData) }),
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    };

    const req = request.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting BloodBridge API & Engine Automated Verification...');
  server = app.listen(PORT);

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const health = await apiCall('/health');
    assert(health.status === 200 && health.data.status === 'online', 'Health check returns status 200 online');

    // 2. Auth - Login as Hospital
    const loginRes = await apiCall('/auth/login', 'POST', {
      email: 'hospital@bloodbridge.org',
      password: 'password123'
    });
    assert(loginRes.status === 200 && loginRes.data.token, 'Hospital login succeeds and returns JWT token');
    const hospitalToken = loginRes.data.token;

    // 3. Auth - Login as Donor
    const donorLogin = await apiCall('/auth/login', 'POST', {
      email: 'donor@bloodbridge.org',
      password: 'password123'
    });
    assert(donorLogin.status === 200 && donorLogin.data.user.bloodGroup === 'O-', 'Donor login returns O- donor profile');

    // 4. Inventory - Search Blood Stock
    const invRes = await apiCall('/inventory?bloodGroup=O-');
    assert(invRes.status === 200 && invRes.data.inventory.length > 0, 'Inventory search by bloodGroup O- returns records');

    // 5. Inventory - Update Stock as Hospital
    const updateStockRes = await apiCall('/inventory/update', 'POST', {
      bloodGroup: 'O-',
      componentType: 'Whole Blood',
      units: 15,
      minThreshold: 5
    }, hospitalToken);
    assert(updateStockRes.status === 200 && updateStockRes.data.item.units === 15, 'Hospital can update stock units');

    // 6. AI Triage Simulation Service Test
    const criticalAI = calculateAIPriority({
      urgencyLevel: 'Critical',
      bloodGroup: 'O-',
      requiredWithinHours: 1,
      unitsRequested: 4,
      patientCondition: 'Emergency ICU Trauma'
    });
    assert(criticalAI.score >= 85 && criticalAI.tier === 'Critical', `AI Prioritizer correctly assigns Critical tier (Score: ${criticalAI.score})`);

    const lowAI = calculateAIPriority({
      urgencyLevel: 'Low',
      bloodGroup: 'A+',
      requiredWithinHours: 48,
      unitsRequested: 1,
      patientCondition: 'Routine elective checkup'
    });
    assert(lowAI.score < 40 && lowAI.tier === 'Low', `AI Prioritizer correctly assigns Low tier for elective case (Score: ${lowAI.score})`);

    // 7. Emergency Request Creation with Live AI Score
    const reqCreateRes = await apiCall('/requests', 'POST', {
      patientName: 'Test Patient Emergency',
      contactPhone: '+1 (555) 999-0000',
      hospitalName: 'Metropolitan General Hospital',
      city: 'Mira Road',
      bloodGroup: 'AB-',
      unitsRequested: 2,
      urgencyLevel: 'Critical',
      requiredWithinHours: 2,
      patientCondition: 'Acute Hemorrhage / Surgery'
    });
    assert(reqCreateRes.status === 201 && reqCreateRes.data.request.aiPriorityScore >= 80, 'Emergency request created with calculated AI score');
    const createdRequestId = reqCreateRes.data.request.id;

    // 8. Hospital Approves Emergency Request
    const approveRes = await apiCall(`/requests/${createdRequestId}/status`, 'PUT', {
      status: 'Approved'
    }, hospitalToken);
    assert(approveRes.status === 200 && approveRes.data.request.status === 'Approved', 'Hospital successfully approves emergency request');

    // 9. Intelligent Donor Matcher Test
    const matchRes = await apiCall('/donors/match?bloodGroup=A%2B&city=New+York');
    assert(matchRes.status === 200 && matchRes.data.donors.length > 0, 'Donor matcher finds compatible donors for A+');

    // 10. Analytics Overview Test
    const analyticsRes = await apiCall('/analytics/overview');
    assert(analyticsRes.status === 200 && analyticsRes.data.metrics.totalDonors > 0, 'Analytics overview calculates metrics & depletion trends');

    console.log(`\n🎉 Verification Complete: ${passed} Passed, ${failed} Failed\n`);
  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
