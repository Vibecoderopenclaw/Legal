import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from './theme';

interface Props {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  step: number;
  min?: number;
  max?: number;
  prefix?: string;
  suffix?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function display(value: number): string {
  // Avoid float noise such as 0.30000000000000004 after stepping.
  return (Math.round(value * 100) / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 });
}

export function NumberField({ label, hint, value, onChange, step, min = 0, max = Number.MAX_SAFE_INTEGER, prefix, suffix }: Props) {
  const t = useTheme();
  const [text, setText] = useState(display(value));
  // Thousands separators get in the way while typing, so drop them on focus.
  const onFocus = () => {
    setFocused(true);
    setText(String(Math.round(value * 100) / 100));
  };
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(display(value));
  }, [value, focused]);

  const commit = (raw: string) => {
    setText(raw);
    const parsed = Number(raw.replace(/[^0-9.]/g, ''));
    if (raw.trim() !== '' && Number.isFinite(parsed)) onChange(clamp(parsed, min, max));
  };

  const nudge = (direction: 1 | -1) => onChange(clamp(Math.round((value + direction * step) * 100) / 100, min, max));

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: t.ink }]}>{label}</Text>
      {hint ? <Text style={[styles.hint, { color: t.muted }]}>{hint}</Text> : null}
      <View style={styles.row}>
        <Pressable
          onPress={() => nudge(-1)}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          style={({ pressed }) => [styles.step, { borderColor: t.line, opacity: pressed ? 0.5 : 1 }]}
        >
          <Text style={[styles.stepText, { color: t.saving }]}>−</Text>
        </Pressable>
        <View style={[styles.inputBox, { backgroundColor: t.field, borderColor: focused ? t.saving : t.line }]}>
          {prefix ? <Text style={[styles.affix, { color: t.muted }]}>{prefix}</Text> : null}
          <TextInput
            value={text}
            onChangeText={commit}
            onFocus={onFocus}
            onBlur={() => setFocused(false)}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel={label}
            style={[styles.input, { color: t.ink }]}
          />
          {suffix ? <Text style={[styles.affix, { color: t.muted }]}>{suffix}</Text> : null}
        </View>
        <Pressable
          onPress={() => nudge(1)}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          style={({ pressed }) => [styles.step, { borderColor: t.line, opacity: pressed ? 0.5 : 1 }]}
        >
          <Text style={[styles.stepText, { color: t.saving }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600' },
  hint: { fontSize: 13, lineHeight: 18, marginTop: -2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { width: 48, height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 24, fontWeight: '500', lineHeight: 28 },
  inputBox: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 4,
  },
  affix: { fontSize: 16, flexShrink: 0 },
  input: { flex: 1, minWidth: 0, fontSize: 18, fontWeight: '600', paddingVertical: 0, fontVariant: ['tabular-nums'] },
});
