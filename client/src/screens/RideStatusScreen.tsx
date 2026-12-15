import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useRideStatus } from '../hooks/useRideStatus';
import { cancelRide as cancelRideApi } from '../services/ride.service';
import { RIDE_STATUS_CONFIG, CANCELLABLE_STATES } from '../utils/rideStatusConfig';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { Platform } from 'react-native';
import RatingCard from './components/RatingCard';

type Props = NativeStackScreenProps<RootStackParamList, 'RideStatus'>;

export default function RideStatusScreen({ route, navigation }: Props) {
  const { rideId } = route.params;
  const queryClient = useQueryClient();
  const { data: ride, isLoading, isError } = useRideStatus(rideId);
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = () => {
  const doCancel = async () => {
    setCancelling(true);
    try {
      await cancelRideApi(rideId);
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
    } catch (err: any) {
      const message = err.response?.data?.message || 'Could not cancel ride';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Error', message);
      }
    } finally {
      setCancelling(false);
    }
  };

  if (Platform.OS === 'web') {
    if (window.confirm('Are you sure you want to cancel this ride?')) {
      doCancel();
    }
  } else {
    Alert.alert('Cancel ride?', 'Are you sure you want to cancel this ride?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, cancel', style: 'destructive', onPress: doCancel },
    ]);
  }
};

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading ride...</Text>
      </View>
    );
  }

  if (isError || !ride) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Could not load ride details.</Text>

        <TouchableOpacity onPress={() => navigation.navigate('RideHistory')}>
          <Text style={styles.link}>Back to History</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusInfo = RIDE_STATUS_CONFIG[ride.status] ?? { label: ride.status, description: '' };
  const canCancel = CANCELLABLE_STATES.includes(ride.status);
  const isTerminal = ride.status === 'RIDE_COMPLETED' || ride.status === 'CANCELLED';

  return (
    <View style={styles.container}>
      <Text style={styles.statusLabel}>{statusInfo.label}</Text>
      <Text style={styles.statusDescription}>{statusInfo.description}</Text>

      <View style={styles.card}>
        <Text style={styles.cardRow}>Vehicle: {ride.vehicleType}</Text>
        <Text style={styles.cardRow}>Pickup: {ride.pickup.address}</Text>
        <Text style={styles.cardRow}>Destination: {ride.destination.address}</Text>
        <Text style={styles.cardRow}>Fare: ₹{ride.fareFinal ?? ride.fareEstimate}</Text>
        {ride.driver && (
          <>
            <Text style={styles.cardRow}>Driver: {ride.driver.name}</Text>
            <Text style={styles.cardRow}>Phone: {ride.driver.phone}</Text>
          </>
        )}
      </View>

      {canCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} disabled={cancelling}>
          {cancelling ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Cancel Ride</Text>}
        </TouchableOpacity>
      )}

       {ride.status === 'RIDE_COMPLETED' && ride.driver && (
          ride.rating ? (
            <Text style={styles.thanks}>Thanks for rating your ride.</Text>
          ) : (
            <RatingCard rideId={rideId} driverName={ride.driver.name} />
          )
        )}

      {isTerminal && (
        <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  statusLabel: { fontSize: 26, fontWeight: 'bold' },
  statusDescription: { fontSize: 15, color: '#666' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 12, padding: 16, gap: 6 },
  cardRow: { fontSize: 14 },
  cancelButton: { backgroundColor: '#c0392b', padding: 14, borderRadius: 8, alignItems: 'center' },
  homeButton: { backgroundColor: '#111', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: 'red' },
  link: { color: '#111', textDecorationLine: 'underline' },
  thanks: { fontSize: 15, color: '#0a7d32', fontWeight: '600' },
});