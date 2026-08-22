const db = require('../config/database');
const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');
const Request = require('../models/Request');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { calculateAIPriority } = require('../services/aiPrioritizationService');

async function seedData() {
  console.log('🌱 Starting BloodBridge database seeding with Mira Bhayandar (Maharashtra, India) dataset...');

  // 1. Clear existing collections
  db.clear('users');
  db.clear('inventory');
  db.clear('requests');
  db.clear('notifications');
  db.clear('activity_logs');

  // 2. Seed Users
  console.log('👤 Creating users (Admin, Hospitals, Donors, Patients) in Mira Bhayandar...');

  // Admin
  const admin = await User.create({
    id: 'user_admin_01',
    name: 'Dr. Ananya Sharma (Chief Medical Admin)',
    email: 'admin@bloodbridge.org',
    password: 'password123',
    role: 'admin',
    phone: '+91 98200 99881',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'BloodBridge Zonal Command Center, Beverly Park, Mira Road (East), Mira Bhayandar - 401107'
  });

  // Hospitals in Mira Bhayandar
  const hospitalWockhardt = await User.create({
    id: 'user_hosp_wockhardt',
    name: 'Wockhardt Super-Specialty Hospital & Blood Center',
    email: 'hospital@bloodbridge.org',
    password: 'password123',
    role: 'hospital',
    hospitalType: 'Level 1 Super-Specialty Trauma Center',
    licenseNumber: 'MH-MB-HOSP-401107',
    phone: '+91 22 6884 6884',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'The Umrao IMSR, Near Mira Road Station, Mira Road East, Mira Bhayandar - 401107',
    coordinates: { lat: 19.2812, lng: 72.8561 }
  });

  const hospitalBhaktivedanta = await User.create({
    id: 'user_hosp_bhaktivedanta',
    name: 'Bhaktivedanta Hospital & Research Institute',
    email: 'bhaktivedanta@bloodbank.org',
    password: 'password123',
    role: 'hospital',
    hospitalType: 'Regional Blood Bank & Charitable Hospital',
    licenseNumber: 'MH-MB-BB-401108',
    phone: '+91 22 2945 2500',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Srishti Complex, Sector 1, Mira Road East, Mira Bhayandar - 401107',
    coordinates: { lat: 19.2895, lng: 72.8680 }
  });

  const hospitalTembha = await User.create({
    id: 'user_hosp_tembha',
    name: 'Bharat Ratna Pandit Bhimsen Joshi Hospital (Tembha)',
    email: 'tembha@gov.in',
    password: 'password123',
    role: 'hospital',
    hospitalType: 'Municipal Civil Trauma Hospital',
    licenseNumber: 'MH-MB-GOV-401101',
    phone: '+91 22 2819 2500',
    city: 'Bhayandar West',
    state: 'Maharashtra',
    address: 'Tembha Hospital Road, Station Area, Bhayandar West, Mira Bhayandar - 401101',
    coordinates: { lat: 19.3082, lng: 72.8488 }
  });

  const hospitalThunga = await User.create({
    id: 'user_hosp_thunga',
    name: 'Thunga Hospital & Critical Care',
    email: 'thunga@hospital.in',
    password: 'password123',
    role: 'hospital',
    hospitalType: 'Emergency Critical Care Unit',
    licenseNumber: 'MH-MB-HOSP-401109',
    phone: '+91 22 2811 7777',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Near Shanti Park, Off Western Express Highway, Mira Road East - 401107',
    coordinates: { lat: 19.2845, lng: 72.8615 }
  });

  const hospitalLifeCare = await User.create({
    id: 'user_hosp_lifecare',
    name: 'Life Care Hospital & Blood Bank',
    email: 'lifecare@bhayandar.org',
    password: 'password123',
    role: 'hospital',
    hospitalType: 'Regional Blood Bank',
    licenseNumber: 'MH-MB-BB-401105',
    phone: '+91 22 2814 1122',
    city: 'Bhayandar East',
    state: 'Maharashtra',
    address: 'Goddev Naka, Fatak Road, Bhayandar East, Mira Bhayandar - 401105',
    coordinates: { lat: 19.3021, lng: 72.8590 }
  });

  // Donors across Mira Bhayandar
  const donorOne = await User.create({
    id: 'user_donor_one',
    name: 'Priya Deshmukh (Universal Hero)',
    email: 'donor@bloodbridge.org',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'O-',
    isAvailable: true,
    totalDonations: 8,
    lastDonatedAt: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(), // 75 days ago (eligible)
    phone: '+91 98201 54321',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Beverly Park, Mira Road (East), Mira Bhayandar',
    coordinates: { lat: 19.2830, lng: 72.8640 }
  });

  const donorTwo = await User.create({
    id: 'user_donor_two',
    name: 'Rahul Verma',
    email: 'rahul.verma@gmail.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'A+',
    isAvailable: true,
    totalDonations: 5,
    lastDonatedAt: new Date(Date.now() - 62 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98192 65432',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Shanti Nagar, Sector 4, Mira Road (East)',
    coordinates: { lat: 19.2860, lng: 72.8600 }
  });

  const donorThree = await User.create({
    id: 'user_donor_three',
    name: 'Amit Patel',
    email: 'amit.patel@outlook.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'B+',
    isAvailable: true,
    totalDonations: 12,
    lastDonatedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98334 76543',
    city: 'Bhayandar East',
    state: 'Maharashtra',
    address: 'Navghar Road, Bhayandar (East), Mira Bhayandar',
    coordinates: { lat: 19.3015, lng: 72.8570 }
  });

  const donorFour = await User.create({
    id: 'user_donor_four',
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@yahoo.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'AB-',
    isAvailable: true,
    totalDonations: 3,
    lastDonatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // Cooldown active
    phone: '+91 98215 87654',
    city: 'Bhayandar West',
    state: 'Maharashtra',
    address: 'Maxus Mall Road, 150 Feet Road, Bhayandar (West)',
    coordinates: { lat: 19.3090, lng: 72.8450 }
  });

  const donorFive = await User.create({
    id: 'user_donor_five',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@gmail.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'O+',
    isAvailable: true,
    totalDonations: 6,
    lastDonatedAt: new Date(Date.now() - 80 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98700 98765',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Srishti Complex, Mira Road (East)',
    coordinates: { lat: 19.2890, lng: 72.8670 }
  });

  const donorSix = await User.create({
    id: 'user_donor_six',
    name: 'Pooja Nair',
    email: 'pooja.nair@health.org',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'A-',
    isAvailable: true,
    totalDonations: 4,
    lastDonatedAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98691 23456',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Kanakia Park, Mira Road (East)',
    coordinates: { lat: 19.2780, lng: 72.8690 }
  });

  const donorSeven = await User.create({
    id: 'user_donor_seven',
    name: 'Rohan Shelar',
    email: 'rohan.shelar@gmail.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'B-',
    isAvailable: true,
    totalDonations: 7,
    lastDonatedAt: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98195 34567',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Pleasant Park, Mira Road (East)',
    coordinates: { lat: 19.2820, lng: 72.8630 }
  });

  const donorEight = await User.create({
    id: 'user_donor_eight',
    name: 'Kavita Gupta',
    email: 'kavita.gupta@rediffmail.com',
    password: 'password123',
    role: 'donor',
    bloodGroup: 'AB+',
    isAvailable: true,
    totalDonations: 9,
    lastDonatedAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString(),
    phone: '+91 98208 45678',
    city: 'Bhayandar East',
    state: 'Maharashtra',
    address: 'Golden Nest Phase 3, Bhayandar (East)',
    coordinates: { lat: 19.2980, lng: 72.8590 }
  });

  // Patients
  const patientDavid = await User.create({
    id: 'user_patient_david',
    name: 'Rohan Mehta (Patient)',
    email: 'patient@bloodbridge.org',
    password: 'password123',
    role: 'patient',
    bloodGroup: 'O-',
    phone: '+91 98200 11223',
    city: 'Mira Road',
    state: 'Maharashtra',
    address: 'Flat 402, Shanti Park, Near Cinemax, Mira Road (East), Mira Bhayandar'
  });

  const patientAnjali = await User.create({
    id: 'user_patient_anjali',
    name: 'Anjali Sawant',
    email: 'anjali.sawant@outlook.com',
    password: 'password123',
    role: 'patient',
    bloodGroup: 'B+',
    phone: '+91 98330 44556',
    city: 'Bhayandar West',
    state: 'Maharashtra',
    address: 'B-12, Station Road, Near Jain Temple, Bhayandar (West)'
  });

  // 3. Seed Blood Inventory across Mira Bhayandar Hospitals
  console.log('🩸 Stocking real-time blood inventories across Mira Bhayandar hospitals...');
  const hospitals = [hospitalWockhardt, hospitalBhaktivedanta, hospitalTembha, hospitalThunga, hospitalLifeCare];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const inventoryTemplates = {
    [hospitalWockhardt.id]: {
      'A+': 18, 'A-': 5, 'B+': 14, 'B-': 3,
      'AB+': 9, 'AB-': 2, 'O+': 24, 'O-': 3 // O- and AB- low
    },
    [hospitalBhaktivedanta.id]: {
      'A+': 28, 'A-': 8, 'B+': 26, 'B-': 6,
      'AB+': 14, 'AB-': 4, 'O+': 36, 'O-': 8
    },
    [hospitalTembha.id]: {
      'A+': 12, 'A-': 2, 'B+': 10, 'B-': 1,
      'AB+': 6, 'AB-': 1, 'O+': 16, 'O-': 2 // Multiple critical shortages
    },
    [hospitalThunga.id]: {
      'A+': 15, 'A-': 4, 'B+': 12, 'B-': 2,
      'AB+': 7, 'AB-': 2, 'O+': 20, 'O-': 4
    },
    [hospitalLifeCare.id]: {
      'A+': 22, 'A-': 6, 'B+': 18, 'B-': 4,
      'AB+': 11, 'AB-': 3, 'O+': 28, 'O-': 6
    }
  };

  for (const hosp of hospitals) {
    const stockMap = inventoryTemplates[hosp.id] || {};
    for (const bg of bloodGroups) {
      const units = stockMap[bg] || 5;
      BloodInventory.setStock(hosp.id, bg, 'Whole Blood', units, 5, {
        hospitalName: hosp.name,
        city: hosp.city,
        state: hosp.state,
        contactPhone: hosp.phone
      });
      BloodInventory.setStock(hosp.id, bg, 'Platelets', Math.max(1, Math.floor(units * 0.4)), 3, {
        hospitalName: hosp.name,
        city: hosp.city,
        state: hosp.state,
        contactPhone: hosp.phone
      });
      BloodInventory.setStock(hosp.id, bg, 'Plasma', Math.max(2, Math.floor(units * 0.6)), 4, {
        hospitalName: hosp.name,
        city: hosp.city,
        state: hosp.state,
        contactPhone: hosp.phone
      });
    }
  }

  // 4. Seed Emergency Blood Requests with AI Prioritization in Mira Bhayandar
  console.log('🧠 Creating active emergency requests with simulated AI triage scores in Mira Bhayandar...');

  const sampleRequests = [
    {
      patientId: patientDavid.id,
      patientName: 'Rohan Mehta',
      contactPhone: '+91 98200 11223',
      email: 'patient@bloodbridge.org',
      hospitalName: 'Wockhardt Super-Specialty Hospital & Blood Center',
      city: 'Mira Road',
      state: 'Maharashtra',
      address: 'ICU Ward 3A, Near Mira Road Station, Mira Road East',
      bloodGroup: 'O-',
      componentType: 'Whole Blood',
      unitsRequested: 3,
      urgencyLevel: 'Critical',
      requiredWithinHours: 2,
      patientCondition: 'Severe Multi-Trauma / Internal Hemorrhage (ICU)',
      doctorName: 'Dr. Rajesh Kulkarni (Trauma Surgery)',
      hospitalRegistrationNo: 'WCK-ER-4011',
      status: 'Pending',
      notes: 'Emergency exploratory laparotomy scheduled. Immediate O- units required.'
    },
    {
      patientId: patientAnjali.id,
      patientName: 'Anjali Sawant',
      contactPhone: '+91 98330 44556',
      email: 'anjali.sawant@outlook.com',
      hospitalName: 'Bhaktivedanta Hospital & Research Institute',
      city: 'Mira Road',
      state: 'Maharashtra',
      address: 'Maternity Wing, Srishti Complex, Mira Road East',
      bloodGroup: 'B+',
      componentType: 'Whole Blood',
      unitsRequested: 2,
      urgencyLevel: 'Urgent',
      requiredWithinHours: 5,
      patientCondition: 'Post-Partum Hemorrhage / Low Platelet Count',
      doctorName: 'Dr. Sunita Deshpande',
      hospitalRegistrationNo: 'BVT-OB-9021',
      status: 'Approved',
      assignedHospitalId: hospitalBhaktivedanta.id,
      assignedHospitalName: hospitalBhaktivedanta.name,
      notes: 'Stable but active bleeding. 2 units cross-matched.'
    },
    {
      patientId: null,
      patientName: 'Rajesh Gupta',
      contactPhone: '+91 98210 99001',
      email: 'rajesh.gupta@gmail.com',
      hospitalName: 'Bharat Ratna Pandit Bhimsen Joshi Hospital (Tembha)',
      city: 'Bhayandar West',
      state: 'Maharashtra',
      address: 'Emergency Hematology Ward, Tembha Hospital Road, Bhayandar West',
      bloodGroup: 'AB-',
      componentType: 'Platelets',
      unitsRequested: 1,
      urgencyLevel: 'Critical',
      requiredWithinHours: 3,
      patientCondition: 'Acute Thrombocytopenia / Severe Dengue Hemorrhage',
      doctorName: 'Dr. Vivek Chawla',
      hospitalRegistrationNo: 'TMB-MED-3310',
      status: 'Dispatched',
      assignedHospitalId: hospitalTembha.id,
      assignedHospitalName: hospitalTembha.name,
      notes: 'Platelet transfusion dispatched from central blood unit.'
    },
    {
      patientId: null,
      patientName: 'Aditya Shinde',
      contactPhone: '+91 98190 88992',
      email: 'aditya.shinde@tech.in',
      hospitalName: 'Thunga Hospital & Critical Care',
      city: 'Mira Road',
      state: 'Maharashtra',
      address: 'Surgical Suite 2, Shanti Park, Mira Road East',
      bloodGroup: 'A+',
      componentType: 'Whole Blood',
      unitsRequested: 2,
      urgencyLevel: 'Medium',
      requiredWithinHours: 24,
      patientCondition: 'Scheduled Orthopedic Joint Replacement Surgery',
      doctorName: 'Dr. Nilesh Shah',
      hospitalRegistrationNo: 'TNG-ORTHO-114',
      status: 'Completed',
      unitsFulfilled: 2,
      assignedHospitalId: hospitalThunga.id,
      assignedHospitalName: hospitalThunga.name,
      notes: 'Transfusion completed uneventfully.'
    },
    {
      patientId: null,
      patientName: 'Neha Iyer',
      contactPhone: '+91 98205 33221',
      email: 'neha.iyer@yahoo.co.in',
      hospitalName: 'Life Care Hospital & Blood Bank',
      city: 'Bhayandar East',
      state: 'Maharashtra',
      address: 'Room 104, Goddev Naka, Fatak Road, Bhayandar East',
      bloodGroup: 'A-',
      componentType: 'Whole Blood',
      unitsRequested: 1,
      urgencyLevel: 'Low',
      requiredWithinHours: 48,
      patientCondition: 'Thalassemia Major Maintenance Transfusion',
      doctorName: 'Dr. Meena Kapoor',
      hospitalRegistrationNo: 'LFC-HEM-782',
      status: 'Pending',
      notes: 'Routine scheduled bi-monthly transfusion refill.'
    }
  ];

  for (const reqData of sampleRequests) {
    const aiResult = calculateAIPriority(reqData);
    Request.create({
      ...reqData,
      aiPriorityScore: aiResult.score,
      aiPriorityTier: aiResult.tier,
      aiPriorityFactors: aiResult.factors,
      aiPriorityRationale: aiResult.rationale
    });
  }

  // 5. Seed Notifications
  console.log('🔔 Seeding initial notifications for Mira Bhayandar...');
  Notification.create({
    userId: hospitalWockhardt.id,
    role: 'hospital',
    title: '🚨 Critical AI Blood Triage Alert',
    message: 'Rohan Mehta requires O- blood urgently (AI Score: 97/100) at Wockhardt Hospital, Mira Road East. Only 3 units available in regional stock!',
    type: 'emergency',
    link: '/dashboard/hospital'
  });

  Notification.create({
    userId: donorOne.id,
    role: 'donor',
    title: '🩸 Urgent O- Blood Request in Mira Road',
    message: 'Wockhardt Hospital (Mira Road East) has raised an immediate request for O- blood. You are a compatible universal donor.',
    type: 'matching',
    link: '/dashboard/donor'
  });

  Notification.create({
    userId: patientDavid.id,
    role: 'patient',
    title: 'Request Transmitted to Network',
    message: 'Your emergency blood request has been dispatched to Mira Bhayandar blood banks and 8 compatible registered donors.',
    type: 'info',
    link: '/dashboard/patient'
  });

  // 6. Seed Activity Logs
  console.log('📜 Seeding activity audit logs...');
  ActivityLog.log('SYSTEM_INITIALIZED', 'BloodBridge Mira Bhayandar Zonal Platform initialized with local hospital mesh', { id: admin.id, name: admin.name, role: 'admin' });
  ActivityLog.log('STOCK_RESTOCKED', 'Bhaktivedanta Blood Bank restocked 36 units of O+ Whole Blood', { id: hospitalBhaktivedanta.id, name: hospitalBhaktivedanta.name, role: 'hospital' });
  ActivityLog.log('REQUEST_CREATED', 'Emergency request raised for Rohan Mehta (O-, 3 units, AI Score: 97) at Wockhardt Hospital', { id: patientDavid.id, name: patientDavid.name, role: 'patient' });

  console.log('✅ Database successfully seeded with Mira Bhayandar, Maharashtra dataset!');
  console.log('---------------------------------------------------------------------');
  console.log('🔑 TEST USER CREDENTIALS (All passwords: password123)');
  console.log('• Admin:    admin@bloodbridge.org (Dr. Ananya Sharma)');
  console.log('• Hospital: hospital@bloodbridge.org (Wockhardt Super-Specialty, Mira Road)');
  console.log('• Donor:    donor@bloodbridge.org (Priya Deshmukh, O- Hero, Beverly Park)');
  console.log('• Patient:  patient@bloodbridge.org (Rohan Mehta, Mira Road)');
  console.log('---------------------------------------------------------------------');
}

if (require.main === module) {
  seedData()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = seedData;
