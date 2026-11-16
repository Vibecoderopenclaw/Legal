import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { defaultPlan, derive, restore, snapshot, type Plan } from './src/model/derive';
import { LABEL, ORDER, RLS, gbp } from './src/model/model';
import { AnalysisTab } from './src/tabs/AnalysisTab';
import { GrowthTab } from './src/tabs/GrowthTab';
import { LaterTab } from './src/tabs/LaterTab';
import { MoneyTab } from './src/tabs/MoneyTab';
import { PlanTab } from './src/tabs/PlanTab';
import { SpendTab } from './src/tabs/SpendTab';
import { C, SERIF } from './src/ui/kit';

const STORAGE_KEY = 'plan.v1';
const TABS = [
  ['plan', 'Plan'],
  ['growth', 'Growth'],
  ['spend', 'Lifestyle'],
  ['money', 'Money'],
  ['later', 'Later life'],
  ['analysis', 'Analysis'],
] as const;
type TabId = (typeof TABS)[number][0];

export default function App() {
  return (
    <SafeAreaProvider>
      <Calculator />
    </SafeAreaProvider>
  );
}

function Calculator() {
  const [s, setS] = useState<Plan>(defaultPlan);
  // The sums take a moment on a phone, so they follow the typing after a short pause.
  const [settled, setSettled] = useState<Plan>(s);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<TabId>('plan');
  const [asap, setAsap] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!saved) return;
        const plan = restore(JSON.parse(saved));
        setS(plan);
        setSettled(plan);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (s === settled) return;
    const timer = setTimeout(() => setSettled(s), 140);
    return () => clearTimeout(timer);
  }, [s, settled]);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot(s))).catch(() => {}), 600);
    return () => clearTimeout(timer);
  }, [s, loaded]);

  const set = useCallback((patch: Plan) => setS((prev) => ({ ...prev, ...patch })), []);
  const d = useMemo(() => derive(settled), [settled]);

  const go = (next: TabId) => {
    setTab(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const retireAsap = () => {
    const live = derive(s);
    const doable = live.ladder.filter((r) => r.both != null);
    if (!doable.length) return setAsap('Nothing works before 75 yet — lower the target or save more.');
    const soonest = Math.min(...doable.map((r) => r.both as number));
    const best = doable.filter((r) => r.both === soonest).sort((x, y) => ORDER.indexOf(y.k) - ORDER.indexOf(x.k))[0];
    set({ standard: best.k, customMonthly: '', retireAt: soonest });
    setAsap(`${soonest} is the earliest you can stop — at the ${LABEL[best.k].toLowerCase()} standard, ${gbp(live.cost(RLS[best.k][live.hh]) / 12)} a month.`);
  };

  const props = { s, d, set };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.tabsWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs} accessibilityRole="tablist">
            {TABS.map(([id, label]) => (
              <Pressable key={id} onPress={() => go(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={[styles.tab, tab === id && styles.tabOn]}>
                <Text style={[styles.tabText, tab === id && styles.tabTextOn]}>{label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'plan' ? (
            <>
              <Text style={styles.h1} accessibilityRole="header">
                When can you stop working?
              </Text>
              <Text style={styles.sub}>
                Add your pensions, pick the lifestyle you want, and see the earliest age the money holds up — on your own, and as a household.
                Everything is in today's money.
              </Text>
              <PlanTab
                {...props}
                asap={asap}
                onAsap={retireAsap}
                onLoad={(plan) => {
                  setS(plan);
                  setAsap('');
                }}
              />
            </>
          ) : null}
          {tab === 'growth' ? <GrowthTab {...props} /> : null}
          {tab === 'spend' ? <SpendTab {...props} /> : null}
          {tab === 'money' ? <MoneyTab {...props} /> : null}
          {tab === 'later' ? <LaterTab {...props} /> : null}
          {tab === 'analysis' ? <AnalysisTab {...props} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: C.paper },
  tabsWrap: { borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.paper },
  tabs: { paddingHorizontal: 10, paddingVertical: 8, gap: 6 },
  tab: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#dfe6e4' },
  tabOn: { backgroundColor: C.go },
  tabText: { fontSize: 14, color: C.soft },
  tabTextOn: { color: '#ffffff', fontWeight: '600' },
  content: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 48, width: '100%', maxWidth: 620, alignSelf: 'center' },
  h1: { fontFamily: SERIF, fontSize: 25, lineHeight: 30, fontWeight: '600', color: C.ink, marginBottom: 4 },
  sub: { color: C.soft, fontSize: 13.5, lineHeight: 19, marginBottom: 4 },
});
