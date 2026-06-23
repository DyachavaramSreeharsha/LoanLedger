import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import {
  getLoan,
  getSummary,
  recordRepayment,
  extractErrorMessage,
  Loan,
  Summary,
  ScheduleEntry,
} from '../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'LoanDetail'>;

export default function LoanDetailScreen({ route }: Props) {
  const { loanId } = route.params;

  const [loan, setLoan] = useState<Loan | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalEntry, setModalEntry] = useState<ScheduleEntry | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [l, s] = await Promise.all([getLoan(loanId), getSummary(loanId)]);
      setLoan(l);
      setSummary(s);
    } catch (err) {
      setActionMessage(extractErrorMessage(err));
    }
    setLoading(false);
  }, [loanId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function openModal(entry: ScheduleEntry) {
    setAmountInput(String(entry.emi));
    setModalEntry(entry);
  }

  async function submitRepayment() {
    if (!modalEntry) return;
    const amount = parseFloat(amountInput);
    if (!amount) return;

    try {
      setSubmitting(true);
      const res = await recordRepayment(loanId, modalEntry.month, amount);
      setModalEntry(null);
      setActionMessage(res.message + (res.entry.mismatchNote ? ' ' + res.entry.mismatchNote : ''));
      await load();
    } catch (err) {
      setActionMessage(extractErrorMessage(err));
      setModalEntry(null);
    }
    setSubmitting(false);
  }

  if (loading || !loan) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#22D3EE" size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 20, paddingTop: 50 }}>
      <Text style={styles.title}>Loan Detail</Text>

      <View style={styles.headerCard}>
        <Text style={styles.headerPrincipal}>Rs.{loan.principal.toLocaleString('en-IN')}</Text>
        <Text style={styles.headerSub}>
          {loan.annualRatePercent}% • {loan.tenureMonths}mo • EMI Rs.{loan.emi.toLocaleString('en-IN')}
        </Text>
      </View>

      {summary && (
        <View style={styles.summaryGrid}>
          <Stat label="Paid" value={`Rs.${summary.totalPaid.toLocaleString('en-IN')}`} />
          <Stat label="Remaining" value={`Rs.${summary.totalRemaining.toLocaleString('en-IN')}`} />
          <Stat label="Months Paid" value={`${summary.monthsPaid}/${summary.totalMonths}`} />
          <Stat label="Flagged" value={`${summary.monthsFlagged}`} />
        </View>
      )}

      {actionMessage ? (
        <View style={styles.msgBox}>
          <Text style={styles.msgText}>{actionMessage}</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Schedule</Text>

      {loan.schedule.map((entry) => (
        <View key={entry.month} style={styles.row}>
          <Text style={styles.td}>{entry.month}</Text>
          <Text style={styles.td}>Rs.{entry.emi.toLocaleString('en-IN')}</Text>
          <Text style={styles.td}>Rs.{entry.balance.toLocaleString('en-IN')}</Text>

          {entry.status === 'pending' ? (
            <TouchableOpacity style={styles.payBtn} onPress={() => openModal(entry)}>
              <Text style={styles.payBtnText}>Pay</Text>
            </TouchableOpacity>
          ) : (
            <Text style={{ color: entry.status === 'paid' ? '#10B981' : '#F59E0B', fontSize: 12 }}>
              {entry.status}
            </Text>
          )}
        </View>
      ))}

      <Modal visible={!!modalEntry} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Month {modalEntry?.month} repayment</Text>
            <TextInput
              style={styles.modalInput}
              value={amountInput}
              onChangeText={setAmountInput}
              keyboardType="numeric"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalEntry(null)}>
                <Text style={{ color: '#94A3B8' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={submitRepayment} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator color="#0F172A" />
                ) : (
                  <Text style={styles.modalSubmitText}>Confirm</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  center: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  headerCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },
  headerPrincipal: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  headerSub: {
    color: '#94A3B8',
    marginTop: 6,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    flexBasis: '47%',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 11,
  },
  statValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  msgBox: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  msgText: {
    color: '#fff',
    fontSize: 12,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  td: {
    color: '#E2E8F0',
    fontSize: 12,
  },
  payBtn: {
    backgroundColor: '#22D3EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  payBtnText: {
    color: '#0F172A',
    fontSize: 11,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000099',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  modalCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 20,
    width: '100%',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
    color: '#fff',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    alignItems: 'center',
  },
  modalSubmit: {
    backgroundColor: '#22D3EE',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalSubmitText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});