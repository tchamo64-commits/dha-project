import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, SafeAreaView } from 'react-native';
import { db } from '../firebase-config';
import { collection, getDocs } from 'firebase/firestore';

export default function DHAHome() {
  const [status, setStatus] = useState('checking');
  const [count, setCount] = useState(0);

  useEffect(() => {
    const test = async () => {
      try {
        const snap = await getDocs(collection(db, 'Users'));
        setCount(snap.size);
        setStatus('connected');
      } catch (e) {
        setStatus('error');
      }
    };
    test();
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Daily Health Assistant</Text>
          <Text style={styles.subtitle}>Minor checkups, quick vitals, daily reminders.</Text>
          <View style={[styles.badge, status === 'connected' && styles.badgeOk, status === 'error' && styles.badgeErr]}>
            <Text style={styles.badgeText}>
              {status === 'checking' ? 'Checking Firebase…' : status === 'connected' ? `Firebase connected · ${count} records` : 'Firebase error'}
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          {[
            { icon: '♥', title: 'Vitals Check', desc: 'BP, pulse, temp, notes over time.', val: count ? `${count} records` : '—' },
            { icon: '✎', title: 'Symptom Logger', desc: 'Headache, fatigue, sleep, mood.', val: null },
            { icon: '⏰', title: 'Daily Reminder', desc: 'Meds, hydration, breathing.', val: 'Today 9:30 AM' },
          ].map(c => (
            <View key={c.title} style={styles.card}>
              <Text style={styles.cardIcon}>{c.icon}</Text>
              <Text style={styles.cardTitle}>{c.title}</Text>
              <Text style={styles.cardDesc}>{c.desc}</Text>
              {c.val && <Text style={styles.cardBadge}>{c.val}</Text>}
            </View>
          ))}
        </View>

        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>Start your checkup</Text>
          <Text style={styles.ctaSub}>Pick a category and save to Firestore.</Text>
          <View style={styles.btn}><Text style={styles.btnText}>Open Health Dashboard</Text></View>
        </View>

        <Text style={styles.footer}>DHA v1 · {new Date().toLocaleDateString('en-CM', { year: 'numeric', month: 'long', day: 'numeric' })}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6fbf8' },
  scroll: { padding: 24, paddingBottom: 48 },
  header: { alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 32, fontWeight: '800', color: '#14382d', letterSpacing: -1.2 },
  subtitle: { fontSize: 17, color: '#4e7d6c', marginTop: 6, textAlign: 'center' },
  badge: { marginTop: 14, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: '#eaf6f2', borderWidth: 1, borderColor: '#d6ebe4' },
  badgeOk: { backgroundColor: '#eaf6f2', borderColor: '#c3e6d6' },
  badgeErr: { backgroundColor: '#fceae8', borderColor: '#f0c2bc' },
  badgeText: { fontWeight: '700', fontSize: 13, color: '#1b7a5a' },
  grid: { gap: 16, marginBottom: 28 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 22, borderWidth: 1, borderColor: '#d6ebe4', shadowColor: '#14382d', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.06, shadowRadius: 14 },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#14382d', marginBottom: 4 },
  cardDesc: { fontSize: 15, color: '#4e7d6c', marginBottom: 10 },
  cardBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: '#eaf6f2', color: '#1b7a5a', fontWeight: '700', fontSize: 12 },
  cta: { backgroundColor: '#fff', borderRadius: 24, padding: 28, borderWidth: 1, borderColor: '#d6ebe4', alignItems: 'center', marginBottom: 24 },
  ctaTitle: { fontSize: 24, fontWeight: '700', color: '#14382d', marginBottom: 4 },
  ctaSub: { fontSize: 16, color: '#4e7d6c', marginBottom: 16 },
  btn: { backgroundColor: '#1b7a5a', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  footer: { textAlign: 'center', color: '#6b8c7b', fontSize: 12, marginTop: 8 },
});
