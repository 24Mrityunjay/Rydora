import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { api } from '../services/api';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    api
      .get('/../health')
      .then((res) => setStatus(JSON.stringify(res.data)))
      .catch((err) => setStatus(`Error: ${err.message}`));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rydora</Text>
      <Text>Backend status: {status}</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Booking')}>
        <Text>Book a Ride</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('RideHistory')}>
        <Text>Ride History</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
        <Text>Profile</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  title: { fontSize: 24, fontWeight: 'bold' },
});