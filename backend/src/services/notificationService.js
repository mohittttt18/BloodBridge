const Notification = require('../models/Notification');
const User = require('../models/User');

const NotificationService = {
  async notifyEmergencyRequestCreated(request) {
    // 1. Notify Hospitals in the same city
    const hospitals = User.find({ role: 'hospital', city: request.city });
    hospitals.forEach(hospital => {
      Notification.create({
        userId: hospital.id,
        role: 'hospital',
        title: `🚨 Emergency Blood Alert (${request.urgencyLevel})`,
        message: `${request.bloodGroup} needed urgently at ${request.hospitalName} (${request.unitsRequested} units). AI Urgency Score: ${request.aiPriorityScore}/100.`,
        type: 'emergency',
        link: `/dashboard/hospital`,
        metadata: { requestId: request.id, bloodGroup: request.bloodGroup }
      });
    });

    // 2. Broadcast to compatible donors in the same city/region
    const donors = User.find({ role: 'donor', city: request.city, isAvailable: true });
    donors.forEach(donor => {
      Notification.create({
        userId: donor.id,
        role: 'donor',
        title: `🩸 Urgent Blood Needed Nearby!`,
        message: `A patient at ${request.hospitalName} urgently requires ${request.bloodGroup} blood. Can you help save a life?`,
        type: 'matching',
        link: `/dashboard/donor`,
        metadata: { requestId: request.id, bloodGroup: request.bloodGroup }
      });
    });

    // 3. Notify Admin
    Notification.create({
      role: 'admin',
      title: `New Blood Request Logged`,
      message: `Request #${request.id.slice(-6)} created for ${request.bloodGroup} (${request.unitsRequested} units) with AI score ${request.aiPriorityScore}`,
      type: 'info',
      metadata: { requestId: request.id }
    });
  },

  async notifyRequestStatusChanged(request, newStatus, actorName) {
    if (request.patientId) {
      let title = `Blood Request Update: ${newStatus}`;
      let type = 'info';
      let msg = `Your request for ${request.bloodGroup} blood at ${request.hospitalName} has been updated to ${newStatus}.`;

      if (newStatus === 'Approved') {
        type = 'success';
        msg = `Great news! ${request.assignedHospitalName || actorName} has approved your blood request for ${request.bloodGroup}. Processing fulfillment.`;
      } else if (newStatus === 'Dispatched') {
        type = 'info';
        msg = `The required blood units are currently packaged and dispatched for delivery to ${request.hospitalName}.`;
      } else if (newStatus === 'Completed') {
        type = 'success';
        msg = `Transfusion completed successfully. Thank you for using BloodBridge!`;
      } else if (newStatus === 'Declined') {
        type = 'alert';
        msg = `Your request was declined by ${actorName || 'hospital'}: ${request.declinedReason || 'Stock unavailable'}. The request remains open for other centers.`;
      }

      Notification.create({
        userId: request.patientId,
        role: 'patient',
        title,
        message: msg,
        type,
        link: '/dashboard/patient',
        metadata: { requestId: request.id, status: newStatus }
      });
    }
  },

  async notifyDirectDonorAlert(donorId, patientName, bloodGroup, hospitalName, contactPhone) {
    return Notification.create({
      userId: donorId,
      role: 'donor',
      title: `⚡ Direct Blood Request Match`,
      message: `${hospitalName} contacted you directly for patient ${patientName} (${bloodGroup}). Contact: ${contactPhone}`,
      type: 'emergency',
      link: '/dashboard/donor',
      metadata: { hospitalName, bloodGroup, contactPhone }
    });
  }
};

module.exports = NotificationService;
