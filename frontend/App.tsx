import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './src/types';
import ApplyScreen from './src/screens/ApplyScreen';
import LoanListScreen from './src/screens/LoanListScreen';
import LoanDetailScreen from './src/screens/LoanDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Apply"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0F172A',
          },
          headerTintColor: '#FFFFFF',
          contentStyle: {
            backgroundColor: '#0F172A',
          },
        }}
      >
        <Stack.Screen
          name="Apply"
          component={ApplyScreen}
          options={{
            title: 'New Application',
          }}
        />

        <Stack.Screen
          name="LoanList"
          component={LoanListScreen}
          options={{
            title: 'Your Loans',
          }}
        />

        <Stack.Screen
          name="LoanDetail"
          component={LoanDetailScreen}
          options={{
            title: 'Loan Detail',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}