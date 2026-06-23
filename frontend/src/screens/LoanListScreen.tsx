import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { listLoans, extractErrorMessage, Loan } from '../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'LoanList'>;

export default function LoanListScreen({ navigation }: Props) {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setLoans(await listLoans());
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#22D3EE" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Your Loans</Text>
      {error && <Text style={styles.errorText}>{error}</Text>}
      <FlatList
        data={loans}
        keyExtractor={(item: Loan) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No loans yet.</Text>}
        renderItem={({ item }: { item: Loan }) => (
          <TouchableOpacity
            style={styles.card}
            disabled={!item.eligible}
            onPress={() => navigation.navigate('LoanDetail', { loanId: item.id })}
          >
            <Text style={styles.cardPrincipal}>₹{item.principal.toLocaleString('en-IN')}</Text>
            <Text style={styles.cardSub}>
              {item.annualRatePercent}% • {item.tenureMonths} months • {item.eligible ? 'Approved' : 'Rejected'}
            </Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Apply')}>
        <Text style={styles.fabText}>+ New Application</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 24,
    paddingTop: 60,
  },

  center: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 24,
  },

  empty: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
  },

  errorText: {
    color: '#F87171',
    marginBottom: 16,
  },

  card: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },

  cardPrincipal: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  cardSub: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 6,
  },

  fab: {
    backgroundColor: '#22D3EE',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },

  fabText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 14,
  },
});