import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from '@react-navigation/native';
import { getRide } from '../services/ride.service';

const TERMINAL_STATES = ['RIDE_COMPLETED', 'CANCELLED'];

export function useRideStatus(rideId: string) {
  const isFocused = useIsFocused();

  return useQuery({
    queryKey: ['ride', rideId],
    queryFn: () => getRide(rideId),
    enabled: isFocused,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && TERMINAL_STATES.includes(status) ? false : 3000;
    },
  });
}