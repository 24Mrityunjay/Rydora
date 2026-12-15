import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { haversineKm, estimateDurationMin } from '../utils/geo';
import { previewFare, createRide } from '../services/ride.service';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Booking'>;

const VEHICLE_TYPES = ['MINI', 'SEDAN', 'SUV', 'PREMIUM'] as const;
type VehicleType = (typeof VEHICLE_TYPES)[number];

export default function BookingScreen({ navigation }: Props) {
  const { coords: pickupCoords, error: locError, loading: locLoading } = useCurrentLocation();

  const [destLat, setDestLat] = useState('');
  const [destLng, setDestLng] = useState('');
  const [destAddress, setDestAddress] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('MINI');

  const [fareEstimate, setFareEstimate] = useState<number | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [durationMin, setDurationMin] = useState<number | null>(null);

  const [fetchingFare, setFetchingFare] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEstimate = pickupCoords && destLat && destLng && destAddress;

  const handleGetFare = async () => {
    if (!pickupCoords) return;
    setError(null);
    setFetchingFare(true);
    try {
      const dLat = parseFloat(destLat);
      const dLng = parseFloat(destLng);
      const dist = haversineKm(pickupCoords.lat, pickupCoords.lng, dLat, dLng);
      const dur = estimateDurationMin(dist);

      const fare = await previewFare({ vehicleType, distanceKm: dist, durationMin: dur });

      setDistanceKm(dist);
      setDurationMin(dur);
      setFareEstimate(fare);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not fetch fare estimate');
    } finally {
      setFetchingFare(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!pickupCoords || !distanceKm || !durationMin) return;
    setError(null);
    setBooking(true);
    try {
      const ride = await createRide({
        vehicleType,
        pickup: { address: 'Current Location', lat: pickupCoords.lat, lng: pickupCoords.lng },
        destination: { address: destAddress, lat: parseFloat(destLat), lng: parseFloat(destLng) },
        distanceKm,
        durationMin,
      });
      navigation.navigate('RideStatus', { rideId: ride._id });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (locLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text>Getting your location...</Text>
      </View>
    );
  }

  if (locError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{locError}</Text>
        <Text>Location access is required to book a ride.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Book a ride</Text>

      <Text style={styles.label}>Pickup</Text>
      <Text style={styles.pickupText}>
        Current location ({pickupCoords?.lat.toFixed(4)}, {pickupCoords?.lng.toFixed(4)})
      </Text>

      <Text style={styles.label}>Destination</Text>
      <TextInput
        style={styles.input}
        placeholder="Address / label"
        value={destAddress}
        onChangeText={setDestAddress}
      />
      <TextInput
        style={styles.input}
        placeholder="Latitude (e.g. 28.6129)"
        keyboardType="numeric"
        value={destLat}
        onChangeText={setDestLat}
      />
      <TextInput
        style={styles.input}
        placeholder="Longitude (e.g. 77.2295)"
        keyboardType="numeric"
        value={destLng}
        onChangeText={setDestLng}
      />
      <Text style={styles.hint}>
        Note: manual coordinates for now — map-based destination picker comes later.
      </Text>

      <Text style={styles.label}>Vehicle type</Text>
      <View style={styles.vehicleRow}>
        {VEHICLE_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.vehicleChip, vehicleType === type && styles.vehicleChipActive]}
            onPress={() => {
              setVehicleType(type);
              setFareEstimate(null);
            }}
          >
            <Text style={vehicleType === type ? styles.vehicleTextActive : styles.vehicleText}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.button, !canEstimate && styles.buttonDisabled]}
        onPress={handleGetFare}
        disabled={!canEstimate || fetchingFare}
      >
        {fetchingFare ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Get Fare Estimate</Text>}
      </TouchableOpacity>

      {fareEstimate !== null && (
        <View style={styles.fareBox}>
          <Text style={styles.fareText}>Estimated fare: ₹{fareEstimate}</Text>
          <Text style={styles.fareSubtext}>
            {distanceKm?.toFixed(1)} km · ~{durationMin} min
          </Text>
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBooking} disabled={booking}>
            {booking ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirm Booking</Text>}
          </TouchableOpacity>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
    
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, color: '#555' },
  pickupText: { fontSize: 15, padding: 10, backgroundColor: '#f0f0f0', borderRadius: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 15 },
  hint: { fontSize: 12, color: '#888', fontStyle: 'italic' },
  vehicleRow: { flexDirection: 'row', gap: 8 },
  vehicleChip: { borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  vehicleChipActive: { backgroundColor: '#111', borderColor: '#111' },
  vehicleText: { color: '#111' },
  vehicleTextActive: { color: '#fff' },
  button: { backgroundColor: '#111', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  buttonDisabled: { backgroundColor: '#aaa' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  fareBox: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, marginTop: 16, gap: 8 },
  fareText: { fontSize: 20, fontWeight: 'bold' },
  fareSubtext: { color: '#666' },
  confirmButton: { backgroundColor: '#0a7d32', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  error: { color: 'red', marginTop: 8 },
});