import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { store } from './src/store/store';
import RootNavigator from './src/navigation/RootNavigator';
import { useEffect } from 'react';
import { setAuthFailureHandler } from './src/services/api';
import { logout } from './src/store/authSlice';

const queryClient = new QueryClient();

export default function App() {

  // inside App component, before the return:
  useEffect(() => {
    setAuthFailureHandler(() => {
      store.dispatch(logout());
    });
  }, []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <RootNavigator />
          <StatusBar style="auto" />
        </NavigationContainer>
      </QueryClientProvider>
    </Provider>
  );
}