import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { createLoan, extractErrorMessage, Loan } from '../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'Apply'>;

export default function ApplyScreen({ navigation }: Props) {
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [income, setIncome] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejected, setRejected] = useState<Loan | null>(null);

  async function handleSubmit() {
    setError(null);
    setRejected(null);

    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseInt(tenure, 10);
    const i = parseFloat(income);

    if (!p || !t || !i || isNaN(r)) {
      setError('Fill in all fields with valid numbers.');
      return;
    }

    try {
      setLoading(true);
      const loan = await createLoan({
        principal: p,
        annualRatePercent: r,
        tenureMonths: t,
        monthlyIncome: i,
      });
      if (loan.eligible) {
        navigation.navigate('LoanDetail', { loanId: loan.id });
      } else {
        setRejected(loan);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    }
    setLoading(false);
  }

  function Input(props: { label: string; value: string; onChangeText: (v: string) => void; placeholder: string }) {
    return (
      <>
        <Text style={styles.label}>{props.label}</Text>
        <TextInput
          style={styles.input}
          value={props.value}
          onChangeText={props.onChangeText}
          keyboardType="numeric"
          placeholder={props.placeholder}
          placeholderTextColor="#64748B"
        />
      </>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>LoanLedger</Text>
      <Text style={styles.subtitle}>New loan application</Text>

      <Input label="Principal (Rs.)" value={principal} onChangeText={setPrincipal} placeholder="500000" />
      <Input label="Annual interest rate (%)" value={rate} onChangeText={setRate} placeholder="10" />
      <Input label="Tenure (months)" value={tenure} onChangeText={setTenure} placeholder="24" />
      <Input label="Monthly income (Rs.)" value={income} onChangeText={setIncome} placeholder="60000" />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Check Eligibility</Text>}
      </TouchableOpacity>

      {rejected && (
        <View style={styles.rejectionBox}>
          <Text style={styles.rejectionTitle}>Rejected</Text>
          <Text style={styles.rejectionText}>{rejected.rejectionReason}</Text>
        </View>
      )}

      <TouchableOpacity onPress={() => navigation.navigate('LoanList')} style={{ marginTop: 18 }}>
        <Text style={styles.link}>View existing loans</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#0F172A',
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    color: '#94A3B8',
    marginBottom: 24,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 13,
    marginBottom: 5,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
  },
  button: {
    backgroundColor: '#22D3EE',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  errorText: {
    color: '#F87171',
    marginTop: 16,
  },
  rejectionBox: {
    backgroundColor: '#1E1418',
    borderColor: '#7F1D1D',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
  },
  rejectionTitle: {
    color: '#F87171',
    fontWeight: '700',
    marginBottom: 4,
  },
  rejectionText: {
    color: '#FCA5A5',
    fontSize: 13,
  },
  link: {
    color: '#22D3EE',
    textAlign: 'center',
  },
});