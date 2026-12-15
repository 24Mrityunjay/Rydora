import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import mongoose from 'mongoose';
import { env } from '../config/env';
import { FareConfig, VehicleType } from '../models/FareConfig.model';

interface FareDefault {
  vehicleType: VehicleType;
  baseFare: number;
  perKm: number;
  perMinute: number;
}

const defaults: FareDefault[] = [
  { vehicleType: 'MINI', baseFare: 50, perKm: 12, perMinute: 1.5 },
  { vehicleType: 'SEDAN', baseFare: 70, perKm: 15, perMinute: 2 },
  { vehicleType: 'SUV', baseFare: 100, perKm: 20, perMinute: 2.5 },
  { vehicleType: 'PREMIUM', baseFare: 150, perKm: 28, perMinute: 3 },
];

async function seed() {
  await mongoose.connect(env.MONGO_URI);
  for (const cfg of defaults) {
    await FareConfig.findOneAndUpdate({ vehicleType: cfg.vehicleType }, cfg, { upsert: true });
  }
  console.log('FareConfig seeded');
  await mongoose.disconnect();
}

seed();