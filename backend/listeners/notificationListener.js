// listeners/notificationListener.js
// Listens for the 'parcel-booked' event and simulates sending an SMS.
//
// Design rules:
//  - The listener runs ASYNCHRONOUSLY – it must never delay the HTTP 201 response.
//  - Errors inside the listener are caught and logged; they never crash the server.
//  - The listener is registered exactly ONCE from server.js at startup.

const parcelEmitter = require('../events/parcelEvents');

function registerNotificationListener() {
  parcelEmitter.on('parcel-booked', async (data) => {
    // data = { trackingId, destinationCity, customerEmail }
    const startTime = new Date().toISOString();
    console.log(`[NOTIFY] start – SMS for ${data.trackingId} to ${data.customerEmail} at ${startTime}`);

    try {
      // Simulate a 2-second SMS delivery delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(`[NOTIFY] done  – SMS sent for ${data.trackingId} to ${data.customerEmail} at ${doneTime}`);
      console.log(`[NOTIFY] message – "Your parcel ${data.trackingId} to ${data.destinationCity} has been booked."`);
    } catch (err) {
      // Log the error but do NOT re-throw – a notification failure must
      // never bring down the server or affect the booking response.
      console.error(`[NOTIFY] error – failed for ${data.trackingId}:`, err.message);
    }
  });

  console.log('[LISTENER] Notification listener registered.');
}

module.exports = registerNotificationListener;
