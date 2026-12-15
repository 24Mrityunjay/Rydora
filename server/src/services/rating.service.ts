import { Types } from 'mongoose';
import { Rating } from '../models/Rating.model';
import { Driver } from '../models/Driver.model';

export async function recomputeDriverRating(driverId: Types.ObjectId | string) {
  const [stats] = await Rating.aggregate([
    { $match: { driver: new Types.ObjectId(driverId.toString()) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (!stats) return;

  await Driver.findByIdAndUpdate(driverId, {
    rating: Math.round(stats.avg * 100) / 100,
    ratingCount: stats.count,
  });
}