import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { AdultGate } from '@/components/collab/AdultGate';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Stepper } from '@/components/ui/Stepper';
import { FieldLabel, TextField } from '@/components/ui/TextField';
import {
  ALLOWANCE_IDS,
  DIFFUSION_IDS,
  PROJECT_IDS,
  SENSITIVE_ALLOWANCES,
  SENSITIVE_PROJECTS,
  isSensitive,
  toAllowance,
  type Agreement,
  type Allowance,
} from '@/content/collabModel';
import { useCollab } from '@/hooks/useCollab';
import { useI18n } from '@/i18n';
import { useAgreements } from '@/storage/agreements';
import { displayName, useProgress } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Contrat-Minute, étape 1 : remplir l'accord (brouillon modifiable jusqu'à la signature). */
export default function AgreementForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const c = t.collab;
  const { stored } = useProgress();
  const { get, save } = useAgreements();
  const L = useCollab();
  const insets = useSafeAreaInsets();

  const initial = useMemo<Agreement>(() => {
    const existing = id ? get(id) : undefined;
    if (existing) return existing;
    const me = displayName(stored.identity);
    const role = stored.profile.role;
    const accepted = stored.moodboard.accepts.map(toAllowance).filter((x): x is Allowance => x !== null);
    return {
      id: newId(),
      createdAt: new Date().toISOString(),
      projectType: 'portrait',
      projectOther: '',
      date: '',
      place: '',
      photographer: role === 'photographe' || role === 'both' ? me : '',
      model: role === 'modele' ? me : '',
      allowed: accepted.length ? accepted : ['habille'],
      // Les refus du moodboard deviennent des interdits écrits, dans la langue de l'app
      forbidden: stored.moodboard.refuses
        .map((r) => {
          const id = toAllowance(r);
          return id ? L.allowances[id] : r;
        })
        .join(', '),
      deliveryCount: 10,
      deliveryDays: 30,
      diffusion: ['book', 'socialPhotographer', 'socialModel'],
      credit: true,
      durationYears: 5,
      signatures: {},
    };
  }, [id, get, stored, L]);

  const [a, setA] = useState<Agreement>(initial);
  const set = <K extends keyof Agreement>(k: K, v: Agreement[K]) => setA((x) => ({ ...x, [k]: v }));
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const ready = a.photographer.trim() && a.model.trim() && a.date.trim() && a.place.trim() && a.allowed.length > 0;
  const sensitive = isSensitive(a);

  return (
    <AdultGate>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.md, paddingBottom: insets.bottom + spacing.xl, gap: spacing.sm }}>
        <AppText muted>{c.formIntro}</AppText>

        <FieldLabel>{c.fields.type}</FieldLabel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {PROJECT_IDS.map((p) => (
            <Chip key={p} label={L.projectTypes[p]} tone={SENSITIVE_PROJECTS.includes(p) ? 'danger' : 'primary'} on={a.projectType === p} onPress={() => set('projectType', p)} />
          ))}
        </View>
        {a.projectType === 'autre' && <TextField value={a.projectOther} onChangeText={(v) => set('projectOther', v)} placeholder={c.placeholders.other} />}

        <FieldLabel>{c.fields.people}</FieldLabel>
        <TextField value={a.photographer} onChangeText={(v) => set('photographer', v)} placeholder={c.placeholders.photographer} maxLength={60} />
        <TextField value={a.model} onChangeText={(v) => set('model', v)} placeholder={c.placeholders.model} maxLength={60} />

        <FieldLabel>{c.fields.when}</FieldLabel>
        <TextField value={a.date} onChangeText={(v) => set('date', v)} placeholder={c.placeholders.date} maxLength={40} />
        <TextField value={a.place} onChangeText={(v) => set('place', v)} placeholder={c.placeholders.place} maxLength={80} />

        <FieldLabel>{c.fields.allowed}</FieldLabel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {ALLOWANCE_IDS.map((x) => (
            <Chip key={x} label={L.allowances[x]} tone={SENSITIVE_ALLOWANCES.includes(x) ? 'danger' : 'primary'} on={a.allowed.includes(x)} onPress={() => set('allowed', toggle(a.allowed, x))} />
          ))}
        </View>
        {sensitive && (
          <View style={{ padding: spacing.md, borderRadius: radius.md, borderLeftWidth: 3, borderLeftColor: colors.danger, backgroundColor: colors.surfaceAlt }}>
            <AppText variant="caption">{c.sensitiveWarning}</AppText>
          </View>
        )}
        <TextField value={a.forbidden} onChangeText={(v) => set('forbidden', v)} placeholder={c.placeholders.forbidden} multiline maxLength={400} />

        <FieldLabel>{c.fields.delivery}</FieldLabel>
        <Stepper value={a.deliveryCount} onChange={(n) => set('deliveryCount', n)} min={1} max={100} suffix={c.units.photos} />
        <Stepper value={a.deliveryDays} onChange={(n) => set('deliveryDays', n)} min={7} max={180} step={7} suffix={c.units.days} />

        <FieldLabel>{c.fields.diffusion}</FieldLabel>
        <View style={{ gap: spacing.sm }}>
          {DIFFUSION_IDS.map((d) => (
            <Chip key={d} label={L.diffusions[d]} on={a.diffusion.includes(d)} onPress={() => set('diffusion', toggle(a.diffusion, d))} />
          ))}
          <Chip label={c.credit} on={a.credit} onPress={() => set('credit', !a.credit)} />
        </View>
        <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Icon name="lock" size={14} color={colors.dangerInk} />
            <AppText variant="overline" color={colors.dangerInk}>
              {c.alwaysForbidden}
            </AppText>
          </View>
          {c.alwaysForbiddenItems.map((x) => (
            <AppText key={x} variant="caption">
              • {x}
            </AppText>
          ))}
        </View>

        <FieldLabel>{c.fields.duration}</FieldLabel>
        <Stepper value={a.durationYears} onChange={(n) => set('durationYears', n)} min={1} max={10} suffix={c.units.years} />

        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Button
            label={c.toSign}
            disabled={!ready}
            onPress={() => {
              save(a);
              router.replace({ pathname: '/collab/signer', params: { id: a.id } });
            }}
          />
          {!ready && (
            <AppText variant="caption" muted style={{ textAlign: 'center' }}>
              {c.missing}
            </AppText>
          )}
          <Button
            kind="ghost"
            label={c.saveDraft}
            onPress={() => {
              save(a);
              router.back();
            }}
          />
        </View>
      </ScrollView>
    </AdultGate>
  );
}
