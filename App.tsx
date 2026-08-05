import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SelectedDateProvider } from './src/context/SelectedDateContext';
import { RootTabs } from './src/navigation/RootTabs';
import { colors } from './src/theme/colors';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
        <SelectedDateProvider>
          <NavigationContainer>
            <RootTabs />
          </NavigationContainer>
        </SelectedDateProvider>
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
