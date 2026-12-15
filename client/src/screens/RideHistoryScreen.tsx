import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRideHistory } from '../hooks/useRideHistory';
import { RIDE_STATUS_CONFIG } from '../utils/rideStatusConfig';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'RideHistory'>;

export default function RideHistoryScreen({ navigation }: Props) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useRideHistory(page);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Could not load ride history.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text>← Back</Text>
          </TouchableOpacity>    
      <Text style={styles.title}>Ride History</Text>

      {data.rides.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.empty}>No rides yet.</Text>
        </View>
      ) : (
        <FlatList
          data={data.rides}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const statusInfo = RIDE_STATUS_CONFIG[item.status] ?? { label: item.status };
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('RideStatus', { rideId: item._id })}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.cardDest} numberOfLines={1}>
                    {item.destination.address}
                  </Text>
                  <Text style={styles.cardStatus}>{statusInfo.label}</Text>
                </View>
                <Text style={styles.cardMeta}>
                  {new Date(item.createdAt).toLocaleDateString()} · {item.vehicleType} · ₹
                  {item.fareFinal ?? item.fareEstimate}
                </Text>
                {item.driver && <Text style={styles.cardMeta}>Driver: {item.driver.name}</Text>}
              </TouchableOpacity>
            );
          }}
        />
      )}

      {data.pagination.pages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            disabled={page <= 1}
            onPress={() => setPage((p) => p - 1)}
            style={[styles.pageButton, page <= 1 && styles.pageButtonDisabled]}
          >
            <Text>Prev</Text>
          </TouchableOpacity>
          <Text>
            Page {data.pagination.page} of {data.pagination.pages}
          </Text>
          <TouchableOpacity
            disabled={page >= data.pagination.pages}
            onPress={() => setPage((p) => p + 1)}
            style={[styles.pageButton, page >= data.pagination.pages && styles.pageButtonDisabled]}
          >
            <Text>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  empty: { color: '#888' },
  error: { color: 'red' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 10, padding: 14, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDest: { fontSize: 15, fontWeight: '600', flex: 1, marginRight: 8 },
  cardStatus: { fontSize: 12, color: '#555', fontWeight: '600' },
  cardMeta: { fontSize: 13, color: '#777', marginTop: 4 },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  pageButton: { padding: 10, backgroundColor: '#eee', borderRadius: 6 },
  pageButtonDisabled: { opacity: 0.4 },
});