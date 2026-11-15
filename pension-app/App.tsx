import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { project, type Inputs } from './src/calc/projection';
import { UK_RULES, defaultStatePensionAge } from './src/calc/ukRules';
import { NumberField } from './src/ui/NumberField';
import { PotChart } from './src/ui/PotChart';
import { gbp, useTheme, type Theme } from './src/ui/theme';

const STORAGE_KEY = 'inputs.v1';

const DEFAULTS: Inputs = {
  currentAge: 35,
  retirementAge: 67,
  planToAge: 95,
  currentPot: 30_000,
  salary: 38_000,
  employeePct: 5,
  employerPct: 3,
  growthPct: 5,
  chargesPct: 0.75,
  inflationPct: 2,
  salaryGrowthPct: 3,
  retirementGrowthPct: 4,
  takeTaxFreeCash: true,
  includeStatePension: true,
  statePensionAge: defaultStatePensionAge(35),
  statePensionAnnual: Math.round(UK_RULES.fullStatePensionAnnual),
};

export default function App() {
  return (
    <SafeAreaProvider>
      <Calculator />
    </SafeAreaProvider>
  );
}

function Calculator() {
  const t = useTheme();
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [showAssumptions, setShowAssumptions] = useState(false);
  /** Follow the default State Pension age until the user sets their own. */
  const statePensionAgeEdited = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) {
          setInputs({ ...DEFAULTS, ...JSON.parse(saved) });
          statePensionAgeEdited.current = true;
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(inputs)).catch(() => {}), 400);
    return () => clearTimeout(timer);
  }, [inputs, loaded]);

  const set = <K extends keyof Inputs>(key: K, value: Inputs[K]) =>
    setInputs((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'currentAge' && !statePensionAgeEdited.current) {
        next.statePensionAge = defaultStatePensionAge(next.currentAge);
      }
      if (key === 'statePensionAge') statePensionAgeEdited.current = true;
      return next;
    });

  const reset = () => {
    statePensionAgeEdited.current = false;
    setInputs(DEFAULTS);
  };

  const result = useMemo(() => project(inputs), [inputs]);
  const retirementAge = Math.max(inputs.currentAge, inputs.retirementAge);
  const statePensionLater = inputs.includeStatePension && inputs.statePensionAge > retirementAge;
  const headline = result.netIncomeWithStatePension;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style="auto" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: t.ink }]} accessibilityRole="header">
            UK Pension Calculator
          </Text>

          <View style={[styles.hero, { backgroundColor: t.accent }]}>
            <Text style={[styles.heroLabel, { color: t.onAccentMuted }]}>
              Estimated retirement income{statePensionLater ? ` from age ${inputs.statePensionAge}` : ''}
            </Text>
            <Text style={[styles.heroValue, { color: t.onAccent }]}>{gbp(headline)} a year</Text>
            <Text style={[styles.heroSub, { color: t.onAccent }]}>
              {gbp(headline / 12)} a month after tax, in today's money
            </Text>
            {statePensionLater ? (
              <Text style={[styles.heroNote, { color: t.onAccentMuted }]}>
                {gbp(result.netIncomeBeforeStatePension)} a year from {retirementAge} until your State Pension starts
              </Text>
            ) : null}
            <View style={[styles.heroStats, { borderTopColor: 'rgba(255,255,255,0.25)' }]}>
              <Stat t={t} label={`Pot at ${retirementAge}`} value={gbp(result.potAtRetirement)} />
              <Stat t={t} label="Tax-free cash" value={gbp(result.taxFreeCash)} />
              <Stat t={t} label="State Pension" value={gbp(result.statePension)} />
            </View>
          </View>

          {result.warnings.map((warning) => (
            <View key={warning} style={[styles.warning, { backgroundColor: t.warnBg }]}>
              <Text style={[styles.warningText, { color: t.warnInk }]}>{warning}</Text>
            </View>
          ))}

          <Card t={t} title="Your pot over time">
            <PotChart rows={result.rows} retirementAge={retirementAge} potAtRetirement={result.potAtRetirement} taxFreeCash={result.taxFreeCash} />
            <Text style={[styles.caption, { color: t.muted }]}>
              Income is set so the pot lasts until age {Math.max(retirementAge + 1, inputs.planToAge)}.
            </Text>
          </Card>

          <Card t={t} title="About you">
            <NumberField label="Your age" value={inputs.currentAge} onChange={(v) => set('currentAge', v)} step={1} min={16} max={90} />
            <NumberField label="Age you plan to retire" value={inputs.retirementAge} onChange={(v) => set('retirementAge', v)} step={1} min={50} max={90} />
            <NumberField label="Salary before tax" value={inputs.salary} onChange={(v) => set('salary', v)} step={1000} prefix="£" suffix="a year" />
          </Card>

          <Card t={t} title="Your pension">
            <NumberField label="Pension pot today" hint="Add up all your workplace and personal pensions." value={inputs.currentPot} onChange={(v) => set('currentPot', v)} step={1000} prefix="£" />
            <NumberField label="You pay in" hint="Including tax relief." value={inputs.employeePct} onChange={(v) => set('employeePct', v)} step={0.5} max={100} suffix="% of salary" />
            <NumberField label="Your employer pays in" value={inputs.employerPct} onChange={(v) => set('employerPct', v)} step={0.5} max={100} suffix="% of salary" />
            <ToggleRow t={t} label="Take 25% tax-free cash at retirement" value={inputs.takeTaxFreeCash} onChange={(v) => set('takeTaxFreeCash', v)} />
          </Card>

          <Card t={t} title="State Pension">
            <ToggleRow t={t} label="Include State Pension" value={inputs.includeStatePension} onChange={(v) => set('includeStatePension', v)} />
            {inputs.includeStatePension ? (
              <>
                <NumberField label="State Pension age" hint="Check yours at gov.uk/state-pension-age." value={inputs.statePensionAge} onChange={(v) => set('statePensionAge', v)} step={1} min={60} max={75} />
                <NumberField
                  label="State Pension amount"
                  hint={`The full amount is ${gbp(UK_RULES.fullStatePensionAnnual)} a year in ${UK_RULES.taxYear}. You need 35 qualifying years to get it.`}
                  value={inputs.statePensionAnnual}
                  onChange={(v) => set('statePensionAnnual', v)}
                  step={100}
                  prefix="£"
                  suffix="a year"
                />
              </>
            ) : null}
          </Card>

          <View style={[styles.card, { backgroundColor: t.card }]}>
            <Pressable
              onPress={() => setShowAssumptions((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: showAssumptions }}
              style={styles.disclosure}
            >
              <Text style={[styles.cardTitle, { color: t.ink }]}>Assumptions</Text>
              <Text style={[styles.disclosureAction, { color: t.saving }]}>{showAssumptions ? 'Hide' : 'Change'}</Text>
            </Pressable>
            {showAssumptions ? (
              <>
                <NumberField label="Investment growth before retirement" value={inputs.growthPct} onChange={(v) => set('growthPct', v)} step={0.5} max={15} suffix="% a year" />
                <NumberField label="Investment growth in retirement" value={inputs.retirementGrowthPct} onChange={(v) => set('retirementGrowthPct', v)} step={0.5} max={15} suffix="% a year" />
                <NumberField label="Charges" value={inputs.chargesPct} onChange={(v) => set('chargesPct', v)} step={0.05} max={5} suffix="% a year" />
                <NumberField label="Inflation" value={inputs.inflationPct} onChange={(v) => set('inflationPct', v)} step={0.5} max={15} suffix="% a year" />
                <NumberField label="Salary growth" value={inputs.salaryGrowthPct} onChange={(v) => set('salaryGrowthPct', v)} step={0.5} max={15} suffix="% a year" />
                <NumberField label="Make the money last until age" value={inputs.planToAge} onChange={(v) => set('planToAge', v)} step={1} min={60} max={110} />
              </>
            ) : (
              <Text style={[styles.caption, { color: t.muted }]}>
                {inputs.growthPct}% growth, {inputs.chargesPct}% charges, {inputs.inflationPct}% inflation, lasting to age {inputs.planToAge}.
              </Text>
            )}
          </View>

          <Pressable onPress={reset} accessibilityRole="button" style={styles.reset}>
            <Text style={[styles.disclosureAction, { color: t.saving }]}>Reset to example figures</Text>
          </Pressable>

          <Text style={[styles.disclaimer, { color: t.muted }]}>
            This is an estimate, not financial advice. It uses {UK_RULES.taxYear} tax rates for England, Wales and Northern Ireland and assumes
            they rise with inflation. Investments can fall as well as rise, and tax rules can change. For free, impartial guidance see
            MoneyHelper or, if you're over 50, Pension Wise.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Card({ t, title, children }: { t: Theme; title: string; children: ReactNode }) {
  return (
    <View style={[styles.card, { backgroundColor: t.card }]}>
      <Text style={[styles.cardTitle, { color: t.ink }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Stat({ t, label, value }: { t: Theme; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statLabel, { color: t.onAccentMuted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: t.onAccent }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function ToggleRow({ t, label, value, onChange }: { t: Theme; label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.toggleLabel, { color: t.ink }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{ true: t.saving, false: t.line }} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 48, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '700', marginTop: 8, marginBottom: 2 },
  hero: { borderRadius: 20, padding: 20, gap: 4 },
  heroLabel: { fontSize: 14, fontWeight: '600' },
  heroValue: { fontSize: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  heroSub: { fontSize: 15 },
  heroNote: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  heroStats: { flexDirection: 'row', gap: 12, marginTop: 14, paddingTop: 14, borderTopWidth: 1 },
  stat: { flex: 1, gap: 2 },
  statLabel: { fontSize: 13 },
  statValue: { fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
  warning: { borderRadius: 12, padding: 12 },
  warningText: { fontSize: 14, lineHeight: 20 },
  card: { borderRadius: 16, padding: 16, gap: 16 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  caption: { fontSize: 13, lineHeight: 18 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  toggleLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  disclosure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  disclosureAction: { fontSize: 15, fontWeight: '600' },
  reset: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  disclaimer: { fontSize: 13, lineHeight: 19 },
});
