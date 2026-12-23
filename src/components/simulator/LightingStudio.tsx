import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { useI18n } from '@/i18n';
import {
  ANGLE_COUNT,
  HEIGHTS,
  MODELS,
  PRESETS,
  SHEET_COLS,
  SHEET_ROWS,
  STEP,
  angleAt,
  angleIndex,
  lightPattern,
} from '@/lib/studio';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Chip } from '../ui/Chip';
import { StopSlider } from './StopSlider';
import { STUDIO_SHEETS, STUDIO_THUMBS } from './studioSheets';

/** Couleurs du studio : c'est une photo, elles ne suivent pas le thème de l'interface. */
const STUDIO = { backdrop: '#292B2F', line: '#7C828B', subject: '#A9AEB6', lamp: '#E5B239', camera: '#ECEAE4', text: '#C9CCD1' };
const SIDE = 84;
const MAX_PHOTO = 300;
const THUMB = 56;

/** Vue du dessus : sujet au centre, appareil en bas, source sur le cercle. */
function PlanView({ angle, reflector }: { angle: number; reflector: boolean }) {
  const a = (angle * Math.PI) / 180;
  const x = 36 + 26 * Math.sin(a);
  const y = 32 + 26 * Math.cos(a);
  return (
    <Svg width={72} height={80} viewBox="0 0 72 80">
      <Circle cx={36} cy={32} r={26} stroke={STUDIO.line} strokeWidth={1} strokeDasharray="2 3" fill="none" />
      <Line x1={x} y1={y} x2={36} y2={32} stroke={STUDIO.lamp} strokeWidth={1.5} opacity={0.7} />
      <Ellipse cx={36} cy={31} rx={8} ry={9} fill={STUDIO.subject} />
      <Path d="M33.5 39 L36 43 L38.5 39 Z" fill={STUDIO.subject} />
      {reflector ? (
        <G transform={`rotate(${angle < 0 ? -35 : 35} ${angle < 0 ? 55 : 17} 47)`}>
          <Rect x={(angle < 0 ? 55 : 17) - 8} y={46} width={16} height={2.5} fill={STUDIO.camera} />
        </G>
      ) : null}
      <Rect x={29} y={69} width={14} height={9} rx={2} fill={STUDIO.camera} />
      <Rect x={33.5} y={65} width={5} height={5} fill={STUDIO.camera} />
      <Circle cx={x} cy={y} r={5.5} fill={STUDIO.lamp} />
    </Svg>
  );
}

/** Vue de côté : hauteur de la source par rapport aux yeux. */
function HeightView({ height }: { height: number }) {
  const h = (height * Math.PI) / 180;
  const x = 22 + 38 * Math.cos(h);
  const y = 40 - 38 * Math.sin(h);
  return (
    <Svg width={72} height={68} viewBox="0 0 72 68">
      <Line x1={22} y1={40} x2={68} y2={40} stroke={STUDIO.line} strokeWidth={1} strokeDasharray="2 3" />
      <Line x1={x} y1={y} x2={22} y2={40} stroke={STUDIO.lamp} strokeWidth={1.5} opacity={0.7} />
      <Ellipse cx={15} cy={39} rx={9} ry={11} fill={STUDIO.subject} />
      <Path d="M23 38 L27 43 L23 44 Z" fill={STUDIO.subject} />
      <Rect x={10} y={48} width={8} height={12} fill={STUDIO.subject} />
      <Circle cx={x} cy={y} r={5.5} fill={STUDIO.lamp} />
    </Svg>
  );
}

/**
 * Studio de lumière : on déplace la source autour d'un buste 3D.
 * Les vues sont précalculées (`scripts/studio`) : aucun moteur 3D, donc ni dépendance native
 * ni calcul sur le téléphone. Changer de vue = décaler la planche derrière une fenêtre.
 */
export function LightingStudio() {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const s = t.lighting;
  const [cardWidth, setCardWidth] = useState(0);
  // Modèle de départ tiré au sort : aucun visage n'est « celui par défaut »
  const [modelIdx, setModelIdx] = useState(() => Math.floor(Math.random() * MODELS.length));
  const [angleIdx, setAngleIdx] = useState(angleIndex(60));
  const [heightIdx, setHeightIdx] = useState(2);
  const [soft, setSoft] = useState(false);
  const [reflector, setReflector] = useState(false);

  const angle = angleAt(angleIdx);
  const height = HEIGHTS[heightIdx];
  const model = s.models[MODELS[modelIdx]];
  const pattern = s.patterns[lightPattern(angle, height)];

  const width = Math.min(MAX_PHOTO, Math.floor(cardWidth) - SIDE);
  const photoHeight = Math.round((width * 5) / 4);
  const view = Math.abs(angle) / STEP;

  // La planche précédente reste dessous tant que la nouvelle n'est pas décodée : pas de clignotement
  const wanted = `${modelIdx}-${heightIdx}-${Number(soft)}-${Number(reflector)}`;
  const [loaded, setLoaded] = useState(wanted);
  const layers = loaded === wanted ? [wanted] : [loaded, wanted];

  const angleLabel = s.angle(angle);
  const heightLabel = s.heights[heightIdx];

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: spacing.md,
      }}
    >
      <AppText variant="overline" muted>
        {s.title}
      </AppText>

      <View
        onLayout={(e) => setCardWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={s.a11y(model.a11y, pattern.title, angleLabel, heightLabel)}
        style={{ flexDirection: 'row', justifyContent: 'center', borderRadius: radius.lg, overflow: 'hidden', backgroundColor: STUDIO.backdrop }}
      >
        {width > 0 && (
          <>
            <View style={{ width, height: photoHeight, overflow: 'hidden', transform: [{ scaleX: angle < 0 ? -1 : 1 }] }}>
              {layers.map((key) => {
                const [m, h, q, r] = key.split('-').map(Number);
                return (
                  <Image
                    key={key}
                    source={STUDIO_SHEETS[m][h][q][r]}
                    onLoad={() => setLoaded(key)}
                    fadeDuration={0}
                    resizeMode="stretch"
                    style={{
                      position: 'absolute',
                      left: -(view % SHEET_COLS) * width,
                      top: -Math.floor(view / SHEET_COLS) * photoHeight,
                      width: width * SHEET_COLS,
                      height: photoHeight * SHEET_ROWS,
                    }}
                  />
                );
              })}
            </View>
            <View style={{ width: SIDE, alignItems: 'center', justifyContent: 'space-evenly', paddingVertical: spacing.sm }}>
              <View style={{ alignItems: 'center', gap: spacing.xs }}>
                <AppText variant="caption" color={STUDIO.text}>
                  {s.plan}
                </AppText>
                <PlanView angle={angle} reflector={reflector} />
              </View>
              <View style={{ alignItems: 'center', gap: spacing.xs }}>
                <AppText variant="caption" color={STUDIO.text}>
                  {s.side}
                </AppText>
                <HeightView height={height} />
              </View>
            </View>
          </>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm, justifyContent: 'space-between' }} accessibilityRole="radiogroup" accessibilityLabel={s.modelLabel}>
        {MODELS.map((id, i) => {
          const on = i === modelIdx;
          return (
            <Pressable
              key={id}
              onPress={() => setModelIdx(i)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={s.models[id].a11y}
              style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: spacing.xs, opacity: pressed ? 0.7 : 1 })}
            >
              <Image
                source={STUDIO_THUMBS[i]}
                fadeDuration={0}
                style={{ width: THUMB, height: THUMB, borderRadius: THUMB / 2, borderWidth: 3, borderColor: on ? colors.accent : colors.border }}
              />
              <AppText variant="caption" muted={!on} style={{ textAlign: 'center' }}>
                {s.models[id].label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="heading" accessibilityLiveRegion="polite">
          {pattern.title}
        </AppText>
        <AppText muted>{pattern.detail}</AppText>
        <AppText muted>{model.tip}</AppText>
      </View>

      <StopSlider
        label={s.angleLabel}
        hintLeft={s.left}
        hintRight={s.right}
        count={ANGLE_COUNT}
        index={angleIdx}
        valueLabel={angleLabel}
        onChange={setAngleIdx}
        emphasized
      />
      <StopSlider
        label={s.heightLabel}
        hintLeft={s.low}
        hintRight={s.high}
        count={HEIGHTS.length}
        index={heightIdx}
        valueLabel={heightLabel}
        onChange={setHeightIdx}
        emphasized
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Chip label={s.soft} on={soft} onPress={() => setSoft((v) => !v)} />
        <Chip label={s.reflector} on={reflector} onPress={() => setReflector((v) => !v)} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="overline" muted>
          {s.presets}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }} accessibilityRole="tablist">
          {PRESETS.map((p) => (
            <Chip
              key={p.id}
              role="tab"
              tone="ink"
              label={s.patterns[p.id].title}
              on={Math.abs(angle) === p.angle && heightIdx === p.height}
              onPress={() => {
                setAngleIdx(angleIndex(p.angle));
                setHeightIdx(p.height);
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
