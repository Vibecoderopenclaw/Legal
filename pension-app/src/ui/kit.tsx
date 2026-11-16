import Slider from '@react-native-community/slider';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch as RNSwitch,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

export const C = {
  ink: '#132430',
  soft: '#5b6f7a',
  paper: '#eaefee',
  card: '#ffffff',
  line: '#d3dcda',
  field: '#fbfcfc',
  go: '#276a58',
  goBg: '#eaf3f0',
  goLine: '#b9d5cc',
  warn: '#9a6417',
  warnBg: '#f7f1e6',
  warnLine: '#e0d1b4',
  stop: '#9e3b36',
  mine: '#1f4e79',
  seg: '#dfe6e4',
  track: '#e4eae8',
};
export const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });
const TABULAR: TextStyle = { fontVariant: ['tabular-nums'] };

type Kids = { children?: ReactNode };

export const H2 = ({ children }: Kids) => (
  <Text style={st.h2} accessibilityRole="header">
    {children}
  </Text>
);
export const H3 = ({ children }: Kids) => (
  <Text style={st.h3} accessibilityRole="header">
    {children}
  </Text>
);
export const Sub = ({ children }: Kids) => <Text style={st.sub}>{children}</Text>;
export const P = ({ children, style }: Kids & { style?: StyleProp<TextStyle> }) => <Text style={[st.p, style]}>{children}</Text>;
export const Note = ({ children, style }: Kids & { style?: StyleProp<TextStyle> }) => <Text style={[st.note, style]}>{children}</Text>;
export const B = ({ children }: Kids) => <Text style={st.bold}>{children}</Text>;
export const Warn = ({ children }: Kids) => <Text style={st.warnText}>{children}</Text>;

export const Card = ({ children, style }: Kids & { style?: StyleProp<ViewStyle> }) => <View style={[st.card, style]}>{children}</View>;
export const Row = ({ children, style }: Kids & { style?: StyleProp<ViewStyle> }) => <View style={[st.row, style]}>{children}</View>;
export const Gap = ({ h = 8 }: { h?: number }) => <View style={{ height: h }} />;

export function Seg({ options, style }: { options: { label: string; on: boolean; onPress: () => void }[]; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[st.seg, style]}>
      {options.map((o) => (
        <Pressable
          key={o.label}
          onPress={o.onPress}
          accessibilityRole="button"
          accessibilityState={{ selected: o.on }}
          style={[st.segBtn, o.on && st.segOn]}
        >
          <Text style={[st.segText, o.on && st.segTextOn]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

interface FieldProps {
  label?: string;
  value: any;
  onText?: (text: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  text?: boolean;
  wide?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A labelled input. Keeps what's being typed while focused, so "2." and an empty box survive mid-edit. */
export function Field({ label, value, onText, placeholder, readOnly, text, wide, style }: FieldProps) {
  const shown = value === null || value === undefined ? '' : String(value);
  const [draft, setDraft] = useState(shown);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setDraft(shown);
  }, [shown, focused]);
  return (
    <View style={[st.f, wide && st.fWide, style]}>
      {label ? <Text style={st.label}>{label}</Text> : null}
      <TextInput
        value={focused ? draft : shown}
        onChangeText={(t) => {
          setDraft(t);
          onText?.(t);
        }}
        onFocus={() => {
          setDraft(shown);
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        editable={!readOnly}
        placeholder={placeholder}
        placeholderTextColor="#93a1a8"
        keyboardType={text ? 'default' : 'decimal-pad'}
        selectTextOnFocus={!text}
        accessibilityLabel={label}
        style={[st.input, focused && st.inputFocus, readOnly && st.inputReadOnly]}
      />
    </View>
  );
}

export function Switch({ label, value, onChange, style }: { label: string; value: boolean; onChange: (v: boolean) => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable style={[st.switch, style]} onPress={() => onChange(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text style={st.switchLabel}>{label}</Text>
      <RNSwitch value={value} onValueChange={onChange} trackColor={{ true: C.go, false: '#c3cecb' }} thumbColor="#ffffff" />
    </Pressable>
  );
}

export function Stat({ l, r, strong, last, color }: { l: ReactNode; r: ReactNode; strong?: boolean; last?: boolean; color?: string }) {
  return (
    <View style={[st.stat, last && st.statLast]}>
      <Text style={[st.statL, strong && st.bold]}>{l}</Text>
      <Text style={[st.statR, strong && st.bold, color ? { color } : null]}>{r}</Text>
    </View>
  );
}

/** A group of Stat rows. */
export function Stats({ children, style }: Kids & { style?: StyleProp<ViewStyle> }) {
  return <View style={[st.stats, style]}>{children}</View>;
}

export function Btn({ label, onPress, ghost, disabled, style }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [st.btn, ghost && st.btnGhost, (pressed || disabled) && { opacity: 0.6 }, style]}
    >
      <Text style={[st.btnText, ghost && { color: C.go }]}>{label}</Text>
    </Pressable>
  );
}

export function AddBtn({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [st.add, pressed && { opacity: 0.6 }, style]}>
      <Text style={st.addText}>{label}</Text>
    </Pressable>
  );
}

export function SmallBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={({ pressed }) => [st.x, pressed && { opacity: 0.6 }]}>
      <Text style={st.xText}>{label}</Text>
    </Pressable>
  );
}

export function Verdict({ kind, children, style }: Kids & { kind: 'go' | 'warn'; style?: StyleProp<ViewStyle> }) {
  const warn = kind === 'warn';
  return (
    <View style={[st.verdict, warn ? st.verdictWarn : st.verdictGo, style]}>
      <Text style={[st.verdictText, { color: warn ? C.warn : C.go }]}>{children}</Text>
    </View>
  );
}
/** The serif headline inside a Verdict. */
export const VB = ({ children }: Kids) => <Text style={st.vb}>{children}</Text>;

export function Range({ label, value, min, max, step = 1, onChange }: { label?: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <View>
      {label ? <Text style={st.label}>{label}</Text> : null}
      <Slider
        value={Math.min(max, Math.max(min, value))}
        minimumValue={min}
        maximumValue={Math.max(max, min + step)}
        step={step}
        onValueChange={(v) => onChange(Math.round(v / step) * step)}
        minimumTrackTintColor={C.go}
        maximumTrackTintColor="#c3cecb"
        thumbTintColor={C.go}
        accessibilityLabel={label}
        style={st.slider}
      />
    </View>
  );
}

export function Select({ label, value, options, onChange, wide }: { label?: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <View style={[st.f, wide && st.fWide]}>
      {label ? <Text style={st.label}>{label}</Text> : null}
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label ?? 'Choose'}: ${current?.label ?? ''}`} style={[st.input, st.select]}>
        <Text style={st.selectText} numberOfLines={1}>
          {current?.label ?? ''}
        </Text>
        <Text style={st.selectCaret}>▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={st.modalBack} onPress={() => setOpen(false)}>
          <Pressable style={st.modalCard} onPress={() => {}}>
            {label ? <Text style={st.modalTitle}>{label}</Text> : null}
            <ScrollView>
              {options.map((o) => (
                <Pressable
                  key={o.value}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: o.value === value }}
                  style={({ pressed }) => [st.option, pressed && { backgroundColor: C.paper }]}
                >
                  <Text style={[st.optionText, o.value === value && { color: C.go, fontWeight: '700' }]}>{o.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export function Details({ summary, children, open: openProp }: Kids & { summary: string; open?: boolean }) {
  const [open, setOpen] = useState(!!openProp);
  useEffect(() => {
    if (openProp) setOpen(true);
  }, [openProp]);
  return (
    <View style={{ marginTop: 10 }}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={st.summary}>
        <Text style={st.summaryText}>
          {open ? '▾' : '▸'} {summary}
        </Text>
      </Pressable>
      {open ? children : null}
    </View>
  );
}

/** A thin horizontal bar: `fill` is the shaded share, `dots` mark points along it (all 0–100). */
export function Track({ fill, fillColor, dots = [] }: { fill: number; fillColor?: string; dots?: { at: number; color: string }[] }) {
  return (
    <View style={st.track}>
      <View style={[st.trackFill, { width: `${Math.min(100, Math.max(0, fill))}%`, backgroundColor: fillColor ?? '#cddbd7' }]} />
      {dots.map((d, i) => (
        <View key={i} style={[st.trackDot, { left: `${Math.min(100, Math.max(0, d.at))}%`, backgroundColor: d.color }]} />
      ))}
    </View>
  );
}

export function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <View style={st.key}>
      {items.map((i) => (
        <View key={i.label} style={st.keyItem}>
          <View style={[st.keySwatch, { backgroundColor: i.color }]} />
          <Text style={st.keyText}>{i.label}</Text>
        </View>
      ))}
    </View>
  );
}

export const st = StyleSheet.create({
  h2: { fontSize: 13, fontWeight: '600', color: C.soft, marginTop: 26, marginBottom: 10, letterSpacing: 0.3 },
  h3: { fontSize: 15, fontWeight: '600', color: C.ink, marginTop: 20, marginBottom: 8 },
  sub: { color: C.soft, fontSize: 13.5, lineHeight: 19, marginBottom: 12 },
  p: { color: C.ink, fontSize: 14, lineHeight: 20 },
  note: { fontSize: 12.5, lineHeight: 18, color: C.soft, marginTop: 8 },
  bold: { fontWeight: '700' },
  warnText: { color: C.warn, fontWeight: '700' },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 14 },
  potcard: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, marginBottom: 8 },
  pothead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' },
  seg: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.seg, borderRadius: 9, padding: 3, gap: 3, marginBottom: 6 },
  segBtn: { flexGrow: 1, flexBasis: 74, minHeight: 40, paddingVertical: 9, paddingHorizontal: 6, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.card, elevation: 1, shadowColor: C.ink, shadowOpacity: 0.12, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  segText: { fontSize: 14, color: C.soft },
  segTextOn: { color: C.ink, fontWeight: '600' },
  f: { flexGrow: 1, flexShrink: 1, flexBasis: 105, minWidth: 90 },
  fWide: { flexBasis: '100%' },
  label: { fontSize: 12.5, color: C.soft, marginBottom: 4 },
  input: {
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 8,
    backgroundColor: C.field,
    fontSize: 15,
    color: C.ink,
    ...TABULAR,
  },
  inputFocus: { borderColor: C.go, borderWidth: 2, paddingHorizontal: 9, paddingVertical: 7 },
  inputReadOnly: { color: C.soft, backgroundColor: '#f0f3f2' },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  selectText: { flex: 1, fontSize: 15, color: C.ink },
  selectCaret: { fontSize: 14, color: C.soft },
  modalBack: { flex: 1, backgroundColor: 'rgba(19,36,48,0.45)', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: C.card, borderRadius: 12, paddingVertical: 8, maxHeight: '80%', width: '100%', maxWidth: 420, alignSelf: 'center' },
  modalTitle: { fontSize: 13, fontWeight: '600', color: C.soft, paddingHorizontal: 16, paddingVertical: 8 },
  option: { paddingHorizontal: 16, minHeight: 46, justifyContent: 'center' },
  optionText: { fontSize: 15.5, color: C.ink },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44, paddingVertical: 4 },
  switchLabel: { flex: 1, fontSize: 14, lineHeight: 19, color: C.ink },
  stats: { marginTop: 8 },
  stat: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#e3e9e7' },
  statLast: { borderBottomWidth: 0 },
  statL: { flexGrow: 1, flexShrink: 1, flexBasis: '40%', fontSize: 14, lineHeight: 19, color: C.ink },
  statR: { flexShrink: 1, maxWidth: '62%', fontSize: 14, lineHeight: 19, color: C.ink, fontWeight: '600', textAlign: 'right', ...TABULAR },
  btn: { flexGrow: 1, flexBasis: 140, minHeight: 46, borderWidth: 1, borderColor: C.go, backgroundColor: C.go, borderRadius: 9, paddingVertical: 11, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: 'transparent' },
  btnText: { color: '#ffffff', fontSize: 14.5, fontWeight: '600', textAlign: 'center' },
  add: { minHeight: 46, borderWidth: 1, borderStyle: 'dashed', borderColor: '#b4c2be', borderRadius: 10, padding: 11, alignItems: 'center', justifyContent: 'center' },
  addText: { color: C.go, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  x: { backgroundColor: '#f0f3f2', borderRadius: 7, paddingVertical: 7, paddingHorizontal: 10, minHeight: 34, justifyContent: 'center' },
  xText: { color: C.soft, fontSize: 13 },
  verdict: { borderRadius: 10, padding: 14, borderWidth: 1, marginTop: 12 },
  verdictGo: { backgroundColor: C.goBg, borderColor: C.goLine },
  verdictWarn: { backgroundColor: C.warnBg, borderColor: C.warnLine },
  verdictText: { fontSize: 14.5, lineHeight: 21 },
  vb: { fontFamily: SERIF, fontSize: 18, fontWeight: '700' },
  slider: { width: '100%', height: 40 },
  summary: { minHeight: 40, justifyContent: 'center' },
  summaryText: { fontSize: 13.5, color: C.soft },
  track: { height: 4, backgroundColor: C.track, borderRadius: 2, marginTop: 11, marginHorizontal: 5 },
  trackFill: { position: 'absolute', left: 0, top: 0, height: 4, borderRadius: 2 },
  trackDot: { position: 'absolute', top: -3, width: 10, height: 10, borderRadius: 5, marginLeft: -5 },
  key: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, paddingLeft: 12, paddingTop: 2, paddingBottom: 8 },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keySwatch: { width: 16, height: 3, borderRadius: 2 },
  keyText: { fontSize: 12.5, color: C.soft },
  serifBig: { fontFamily: SERIF, ...TABULAR },
});
