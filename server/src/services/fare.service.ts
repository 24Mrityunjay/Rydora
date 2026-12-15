import { FareConfig } from '../models/FareConfig.model';
import { ApiError } from '../utils/ApiError';

interface FareEstimateInput {
  vehicleType: string;
  distanceKm: number;
  durationMin: number;
}

export async function estimateFare({ vehicleType, distanceKm, durationMin }: FareEstimateInput): Promise<number> {
  const config = await FareConfig.findOne({ vehicleType, isActive: true });
  if (!config) throw new ApiError(400, `No active fare config for vehicle type ${vehicleType}`);

  const fare =
    config.baseFare +
    distanceKm * config.perKm +
    durationMin * config.perMinute;

  return Math.round(fare * config.surgeMultiplier);
}