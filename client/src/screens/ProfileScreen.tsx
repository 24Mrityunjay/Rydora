import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList, Platform } from 'react-native';
import { useDispatch } from 'react-redux';
import { useProfile, useUpdateProfile } from '../hooks/useProfile';
import { logoutUser } from '../services/auth.service';
import { logout as logoutAction } from '../store/authSlice';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const dispatch = useDispatch();
  const { data: user, isLoading } = useProfile();
  const updateMutation = useUpdateProfile();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
    }
  }, [user]);

  const handleSave = async () => {
    await updateMutation.mutateAsync({ name, phone });
    setEditing(false);
  };

  const handleLogout = async () => {
    await logoutUser();
    dispatch(logoutAction());
  };

  if (isLoading || !user) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <Text style={styles.label}>Name</Text>
      {editing ? (
        <TextInput style={styles.input} value={name} onChangeText={setName} />
      ) : (
        <Text style={styles.value}>{user.name}</Text>
      )}

      <Text style={styles.label}>Email</Text>
      <Text style={styles.value}>{user.email}</Text>
      <Text style={styles.hint}>Email cannot be changed</Text>

      <Text style={styles.label}>Phone</Text>
      {editing ? (
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      ) : (
        <Text style={styles.value}>{user.phone}</Text>
      )}

      {editing ? (
        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.button} onPress={() => setEditing(true)}>
          <Text style={styles.buttonText}>Edit Profile</Text>
        </TouchableOpacity>
      )}

      <Text style={[styles.label, { marginTop: 24 }]}>Saved Locations</Text>
      {user.savedLocations?.length > 0 ? (
        <FlatList
          data={user.savedLocations}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item }) => (
            <View style={styles.locationCard}>
              <Text style={styles.locationLabel}>{item.label}</Text>
              <Text style={styles.locationAddress}>{item.address}</Text>
            </View>
          )}
        />
      ) : (
        <Text style={styles.hint}>No saved locations yet.</Text>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 6 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginTop: 10 },
  value: { fontSize: 16 },
  hint: { fontSize: 12, color: '#999' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, fontSize: 16 },
  row: { flexDirection: 'row', gap: 10, marginTop: 16 },
  button: { backgroundColor: '#111', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 16, flex: 1 },
  buttonText: { color: '#fff', fontWeight: '600' },
  cancelButton: { backgroundColor: '#eee', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 16, flex: 1 },
  cancelButtonText: { color: '#333', fontWeight: '600' },
  locationCard: { backgroundColor: '#f5f5f5', padding: 12, borderRadius: 8, marginTop: 8 },
  locationLabel: { fontWeight: '600' },
  locationAddress: { color: '#666', fontSize: 13 },
  logoutButton: { marginTop: 32, alignItems: 'center' },
  logoutText: { color: '#c0392b', fontWeight: '600' },
});