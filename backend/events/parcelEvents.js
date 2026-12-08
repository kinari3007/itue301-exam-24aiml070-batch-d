// events/parcelEvents.js
// Custom EventEmitter subclass for parcel-related events.
//
// Using a subclass (instead of the raw EventEmitter) is good practice:
// it gives the emitter a clear name in logs and stack traces, and makes
// it easy to add parcel-specific helper methods later.
//
// A single shared instance is exported so every module that imports this
// file uses the SAME emitter object – essential for the listener
// registered in server.js to receive events emitted by the controller.

const EventEmitter = require('events');

class ParcelEmitter extends EventEmitter {}

// One shared instance for the whole application
const parcelEmitter = new ParcelEmitter();

module.exports = parcelEmitter;
