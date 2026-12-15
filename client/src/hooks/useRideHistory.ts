import { useQuery } from '@tanstack/react-query';
import { getRideHistory } from '../services/ride.service';

export function useRideHistory(page: number) {
  return useQuery({
    queryKey: ['rideHistory', page],
    queryFn: () => getRideHistory({ page, limit: 10 }),
  });
}