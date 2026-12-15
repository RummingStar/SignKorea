import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { Card, Locale } from '../data/catalog';
import { cardArtById } from '../data/cardArt';
import { t } from '../i18n/strings';
import { cardPhotos } from './cardPhotos';
import { SceneVisual } from './SceneVisual';

type Props = {
  card: Card;
  locale: Locale;
  compact?: boolean;
  onPress?: () => void;
  concealMeaning?: boolean;
};

const palette: Record<Card['category'], { background: string; ink: string; accent: string; glow: string }> = {
  food: { background: '#B85C43', ink: '#512D27', accent: '#FFE0AE', glow: '#E98D68' },
  transport: { background: '#315B70', ink: '#1A3C4D', accent: '#D5E9EA', glow: '#6192A2' },
  essentials: { background: '#397363', ink: '#214B40', accent: '#DFF0DE', glow: '#6EA68E' },
  daily: { background: '#637B8F', ink: '#364C5E', accent: '#DFEBEE', glow: '#93A7B4' },
  shopping: { background: '#967544', ink: '#59472F', accent: '#FFF0CE', glow: '#C5A36C' },
  stay: { background: '#756C8E', ink: '#413950', accent: '#F1EAF4', glow: '#AA9CB7' },
  safety: { background: '#39755B', ink: '#1E503E', accent: '#E0F1DC', glow: '#70A47A' },
};

export function SignVisual({ card, locale, compact = false, onPress, concealMeaning = false }: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const dense = compact || screenHeight < 620;
  const art = cardArtById[card.id];
  const colors = palette[card.category];
  const labelSize = card.word.length > 4 ? 25 : card.word.length > 3 ? 28 : 34;
  const photo = cardPhotos[card.id];
  const content = photo ? (
    <View style={[styles.photoFrame, { backgroundColor: colors.background }]}>
      <Image source={photo} resizeMode="cover" style={styles.photo} />
      <View style={styles.photoShade} />
      <View style={styles.photoTop}><Text style={styles.topLabel}>SIGNKOREA</Text><Text style={styles.topLabel}>{String(Number(card.id.split('-')[1]) + 1).padStart(2, '0')}</Text></View>
      <View style={[styles.photoCaption, dense && styles.densePhotoCaption]}>
        <View style={[styles.signBoard, dense && styles.denseSignBoard, { borderColor: colors.ink }]}>
          <View style={[styles.signAccent, { backgroundColor: colors.background }]} />
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.signWord, { color: colors.ink, fontSize: dense ? 22 : labelSize }]}>{card.word}</Text>
          <View style={[styles.signAccent, { backgroundColor: colors.background }]} />
        </View>
        <Text style={styles.sourceNote}>{t(locale, 'generatedNotice')}</Text>
      </View>
    </View>
  ) : (
    <View style={[styles.frame, dense && styles.denseFrame, { backgroundColor: colors.background }]}>
      <View style={[styles.glow, { backgroundColor: colors.glow }]} />
      <View style={styles.topLine}>
        <Text style={styles.topLabel}>SIGNKOREA</Text>
        <Text style={styles.topNumber}>{String(Number(card.id.split('-')[1]) + 1).padStart(2, '0')}</Text>
      </View>
      <View style={[styles.artCenter, dense && styles.denseArtCenter]}>
        <SceneVisual cardId={card.id} category={card.category} compact={dense} background={colors.background} accent={colors.accent} ink={colors.ink} />
        <View style={[styles.signBoard, dense && styles.denseSignBoard, { borderColor: colors.ink }]}>
          <View style={[styles.signAccent, { backgroundColor: colors.background }]} />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[styles.signWord, { color: colors.ink, fontSize: dense ? 22 : labelSize }]}
          >
            {card.word}
          </Text>
          <View style={[styles.signAccent, { backgroundColor: colors.background }]} />
        </View>
      </View>
      <View style={[styles.bottomLine, dense && styles.denseBottomLine]}>
        <View style={styles.bottomRule} />
        <Text style={styles.sourceNote}>{t(locale, 'sourceNotice')}</Text>
      </View>
    </View>
  );

  const accessibleDescription = concealMeaning ? card.word : `${card.word} · ${art.scene[locale]} · ${card.meaning[locale]}`;
  if (!onPress) return <View accessible accessibilityLabel={accessibleDescription}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${t(locale, 'zoom')}: ${accessibleDescription}`}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoFrame: { width: '100%', aspectRatio: 1122 / 1402, borderRadius: 24, overflow: 'hidden', position: 'relative' },
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  photoShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(12,28,34,0.15)' },
  photoTop: { position: 'absolute', top: 17, left: 17, right: 17, flexDirection: 'row', justifyContent: 'space-between' },
  photoCaption: { position: 'absolute', bottom: 16, left: 16, right: 16, gap: 8, backgroundColor: 'rgba(12,28,34,0.63)', borderRadius: 15, padding: 10 },
  densePhotoCaption: { bottom: 8, left: 8, right: 8, gap: 4, padding: 5 },
  frame: { width: '100%', aspectRatio: 1122 / 1402, borderRadius: 24, overflow: 'hidden', padding: 17, justifyContent: 'space-between', position: 'relative' },
  denseFrame: { padding: 10, borderRadius: 18 },
  glow: { width: '95%', height: '65%', borderRadius: 999, position: 'absolute', top: '-10%', right: '-30%', opacity: 0.38 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topLabel: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 2.3 },
  topNumber: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', opacity: 0.75 },
  artCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 13, paddingVertical: 8 },
  denseArtCenter: { gap: 5, paddingVertical: 3 },
  symbolHalo: { width: 92, height: 92, borderRadius: 46, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.16)' },
  denseSymbolHalo: { width: 54, height: 54, borderRadius: 27 },
  symbol: { fontSize: 45, color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
  compactSymbol: { fontSize: 28 },
  signBoard: { width: '100%', minHeight: 82, borderRadius: 13, borderWidth: 2, backgroundColor: '#FFF9ED', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', paddingHorizontal: 7, gap: 7, shadowColor: '#17272D', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 9 }, elevation: 5 },
  denseSignBoard: { minHeight: 54, borderRadius: 9, gap: 4, paddingHorizontal: 4 },
  signAccent: { width: 4, height: 24, borderRadius: 2 },
  signWord: { flex: 1, fontWeight: '900', textAlign: 'center', letterSpacing: -0.8 },
  scene: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', textAlign: 'center', lineHeight: 18 },
  compactScene: { fontSize: 11, lineHeight: 15 },
  bottomLine: { gap: 8 },
  denseBottomLine: { gap: 4 },
  bottomRule: { height: 1, backgroundColor: 'rgba(255,255,255,0.44)' },
  sourceNote: { color: '#FFFFFF', opacity: 0.82, fontSize: 9, letterSpacing: 0.2, textAlign: 'center' },
});
