export const RIDE_STATUS_CONFIG: Record<string, { label: string; description: string }> = {
  REQUESTED: { label: 'Requested', description: 'Waiting for a driver to accept your ride...' },
  SEARCHING_DRIVER: { label: 'Searching', description: 'Looking for nearby drivers...' },
  DRIVER_ASSIGNED: { label: 'Driver Assigned', description: 'A driver has been assigned to your ride.' },
  DRIVER_ACCEPTED: { label: 'Driver Accepted', description: 'Your driver is on the way to pick you up.' },
  DRIVER_ARRIVING: { label: 'Arriving', description: 'Your driver is arriving shortly.' },
  DRIVER_ARRIVED: { label: 'Driver Arrived', description: 'Your driver has arrived at the pickup point.' },
  RIDE_STARTED: { label: 'On Trip', description: 'Your ride is in progress.' },
  RIDE_COMPLETED: { label: 'Completed', description: 'Your ride has been completed. Thanks for riding!' },
  CANCELLED: { label: 'Cancelled', description: 'This ride was cancelled.' },
};

export const CANCELLABLE_STATES = ['REQUESTED', 'SEARCHING_DRIVER', 'DRIVER_ASSIGNED', 'DRIVER_ACCEPTED', 'DRIVER_ARRIVING', 'DRIVER_ARRIVED'];