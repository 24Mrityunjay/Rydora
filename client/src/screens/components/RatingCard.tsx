import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { rateRide } from '../../services/ride.service';

interface Props {
  rideId: string;
  driverName?: string;
}

export default function RatingCard({ rideId, driverName }: Props) {
  const queryClient = useQueryClient();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (stars === 0) {
      setError('Select a star rating first');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await rateRide(rideId, { rating: stars, review: review.trim() || undefined });
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Rate {driverName ?? 'your driver'}</Text>

      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => setStars(n)} accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}>
            <Text style={[styles.star, n <= stars && styles.starActive]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Add a review (optional)"
        value={review}
        onChangeText={setReview}
        maxLength={500}
        multiline
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit Rating</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#f5f5f5', borderRadius: 12, padding: 16, gap: 12 },
  title: { fontSize: 16, fontWeight: '600' },
  starRow: { flexDirection: 'row', gap: 8 },
  star: { fontSize: 36, color: '#ccc' },
  starActive: { color: '#f5a623' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, minHeight: 60, textAlignVertical: 'top', backgroundColor: '#fff' },
  button: { backgroundColor: '#111', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  error: { color: 'red', fontSize: 13 },
});