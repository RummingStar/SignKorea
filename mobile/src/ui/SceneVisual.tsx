import {
  ArrowDown, ArrowUp, ArrowUpFromLine, BadgePercent, BaggageClaim, Ban,
  Bandage, Banknote, Bath, BatteryCharging, BedDouble, BellRing, BookOpen,
  Boxes, BriefcaseBusiness, BrushCleaning, BusFront, CalendarDays, CarFront,
  Carrot, CigaretteOff, ClipboardList, Clock, Coins, Construction, CookingPot,
  CreditCard, DoorClosed, DoorOpen, Droplets, Eye, FileText, Flag, Flame,
  Footprints, Gauge, GlassWater, HandHelping, HardHat, Hash, Heart, HeartPulse,
  Hospital, Hourglass, Info, KeyRound, Landmark, Languages, Leaf, ListOrdered,
  LockKeyhole, Mail, MapPin, MessageCircle, Moon, Navigation, Octagon, Package,
  PackageX, PhoneCall, Pill, Plus, Receipt, RotateCcw, Route, Ruler, Salad,
  ScanLine, Search, Shirt, ShoppingBag, ShoppingBasket, Siren, Smartphone,
  Soup, Sparkles, SquareParking, Star, Stethoscope, Store, Sunrise, Tag,
  Thermometer, Ticket, TrainFront, TriangleAlert, UserRound, Utensils,
  WashingMachine, Wifi, Wrench, Zap,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Category } from '../domain/recommendation';
import { sceneSpecById } from '../data/sceneSpecs';

const iconMap = {
  ArrowDown, ArrowUp, ArrowUpFromLine, BadgePercent, BaggageClaim, Ban,
  Bandage, Banknote, Bath, BatteryCharging, BedDouble, BellRing, BookOpen,
  Boxes, BriefcaseBusiness, BrushCleaning, BusFront, CalendarDays, CarFront,
  Carrot, CigaretteOff, ClipboardList, Clock, Coins, Construction, CookingPot,
  CreditCard, DoorClosed, DoorOpen, Droplets, Eye, FileText, Flag, Flame,
  Footprints, Gauge, GlassWater, HandHelping, HardHat, Hash, Heart, HeartPulse,
  Hospital, Hourglass, Info, KeyRound, Landmark, Languages, Leaf, ListOrdered,
  LockKeyhole, Mail, MapPin, MessageCircle, Moon, Navigation, Octagon, Package,
  PackageX, PhoneCall, Pill, Plus, Receipt, RotateCcw, Route, Ruler, Salad,
  ScanLine, Search, Shirt, ShoppingBag, ShoppingBasket, Siren, Smartphone,
  Soup, Sparkles, SquareParking, Star, Stethoscope, Store, Sunrise, Tag,
  Thermometer, Ticket, TrainFront, TriangleAlert, UserRound, Utensils,
  WashingMachine, Wifi, Wrench, Zap,
};

type Props = {
  cardId: string;
  category: Category;
  compact: boolean;
  background: string;
  accent: string;
  ink: string;
};

function Background({ category, background, accent, ink }: Pick<Props, 'category' | 'background' | 'accent' | 'ink'>) {
  return (
    <Svg viewBox="0 0 320 214" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sceneSky" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={accent} stopOpacity="0.93" />
          <Stop offset="1" stopColor="#FFF9EF" stopOpacity="0.98" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="214" fill="url(#sceneSky)" />
      <Circle cx="270" cy="36" r="37" fill="#FFFFFF" opacity="0.44" />
      <Path d="M0 177 Q80 163 160 177 T320 176 V214 H0Z" fill={background} opacity="0.24" />
      {category === 'food' && <>
        <Rect x="20" y="42" width="280" height="139" rx="13" fill="#FFF8E8" opacity="0.65" />
        <Path d="M18 52 L36 18 H284 L302 52Z" fill={background} opacity="0.48" />
        <Path d="M54 18 L47 52 M104 18 L101 52 M154 18 V52 M204 18 L207 52 M254 18 L262 52" stroke="#FFF9EF" strokeWidth="9" opacity="0.75" />
        <Line x1="25" y1="180" x2="295" y2="180" stroke={ink} strokeWidth="5" opacity="0.32" />
        <Ellipse cx="160" cy="184" rx="108" ry="14" fill={ink} opacity="0.14" />
      </>}
      {category === 'transport' && <>
        <Rect x="15" y="59" width="34" height="88" fill={ink} opacity="0.13" />
        <Rect x="49" y="81" width="30" height="66" fill={ink} opacity="0.12" />
        <Rect x="252" y="68" width="29" height="79" fill={ink} opacity="0.13" />
        <Rect x="281" y="49" width="25" height="98" fill={ink} opacity="0.11" />
        <Path d="M0 159 H320 M0 181 H320" stroke={ink} strokeWidth="4" opacity="0.25" />
        <Path d="M15 169 H72 M95 169 H154 M179 169 H237 M260 169 H307" stroke="#FFF9EF" strokeWidth="5" strokeLinecap="round" />
      </>}
      {category === 'essentials' && <>
        <Rect x="25" y="64" width="80" height="106" rx="4" fill="#FFF9EF" opacity="0.67" />
        <Rect x="217" y="40" width="75" height="130" rx="4" fill="#FFF9EF" opacity="0.53" />
        <Path d="M43 83 H87 M65 62 V105" stroke={background} strokeWidth="8" opacity="0.47" />
        <Rect x="230" y="65" width="17" height="19" fill={background} opacity="0.28" />
        <Rect x="259" y="65" width="17" height="19" fill={background} opacity="0.28" />
        <Path d="M0 173 H320" stroke={ink} strokeWidth="4" opacity="0.22" />
      </>}
      {category === 'daily' && <>
        <Rect x="20" y="27" width="104" height="114" rx="6" fill="#FFFFFF" opacity="0.48" />
        <Path d="M72 27 V141 M20 85 H124" stroke={background} strokeWidth="5" opacity="0.3" />
        <Rect x="230" y="85" width="60" height="82" rx="5" fill="#FFFFFF" opacity="0.48" />
        <Path d="M0 171 H320" stroke={ink} strokeWidth="4" opacity="0.2" />
        <Circle cx="270" cy="51" r="19" fill={background} opacity="0.24" />
      </>}
      {category === 'shopping' && <>
        <Path d="M0 46 L26 14 H294 L320 46Z" fill={background} opacity="0.48" />
        <Path d="M22 14 L10 46 M72 14 L66 46 M122 14 L122 46 M172 14 L176 46 M222 14 L230 46 M272 14 L284 46" stroke="#FFF9EF" strokeWidth="9" opacity="0.76" />
        <Rect x="20" y="47" width="280" height="124" fill="#FFF9EF" opacity="0.51" />
        <Rect x="38" y="78" width="56" height="67" rx="3" fill={background} opacity="0.2" />
        <Rect x="225" y="78" width="56" height="67" rx="3" fill={background} opacity="0.2" />
      </>}
      {category === 'stay' && <>
        <Rect x="22" y="31" width="85" height="94" rx="5" fill="#FFFFFF" opacity="0.52" />
        <Path d="M65 31 V125 M22 77 H107" stroke={background} strokeWidth="5" opacity="0.27" />
        <Rect x="236" y="88" width="58" height="78" rx="7" fill={background} opacity="0.25" />
        <Path d="M0 174 H320" stroke={ink} strokeWidth="4" opacity="0.19" />
        <Ellipse cx="159" cy="190" rx="110" ry="12" fill={ink} opacity="0.12" />
      </>}
      {category === 'safety' && <>
        <Path d="M0 26 H320 M0 174 H320" stroke={ink} strokeWidth="6" opacity="0.19" />
        <Path d="M0 182 L26 214 M42 182 L68 214 M84 182 L110 214 M126 182 L152 214 M168 182 L194 214 M210 182 L236 214 M252 182 L278 214 M294 182 L320 214" stroke={ink} strokeWidth="10" opacity="0.16" />
        <Rect x="28" y="47" width="36" height="118" rx="6" fill={background} opacity="0.14" />
        <Rect x="256" y="47" width="36" height="118" rx="6" fill={background} opacity="0.14" />
      </>}
    </Svg>
  );
}

function BespokeSubject({ cardId, ink, background, compact }: { cardId: string; ink: string; background: string; compact: boolean }) {
  if (!['food-5', 'essentials-8', 'daily-12', 'daily-13', 'stay-14', 'safety-16'].includes(cardId)) return null;
  return <Svg viewBox="0 0 110 110" width={compact ? 75 : 106} height={compact ? 75 : 106}>
    {cardId === 'food-5' && <>
      <Ellipse cx="55" cy="73" rx="44" ry="19" fill={ink} />
      <Path d="M16 68 Q21 101 55 101 Q89 101 94 68" fill="#F3E4D2" stroke={ink} strokeWidth="4" />
      <Ellipse cx="55" cy="65" rx="39" ry="15" fill="#C94B33" stroke={ink} strokeWidth="3" />
      <Rect x="26" y="58" width="18" height="8" rx="4" fill="#FFF1D5" transform="rotate(-12 35 62)" />
      <Rect x="44" y="64" width="19" height="8" rx="4" fill="#FFF1D5" transform="rotate(8 53 68)" />
      <Rect x="64" y="56" width="19" height="8" rx="4" fill="#FFF1D5" transform="rotate(-7 73 60)" />
      <Path d="M37 42 Q30 31 38 23 M56 41 Q49 29 57 19 M74 41 Q69 30 75 23" stroke={background} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>}
    {cardId === 'essentials-8' && <>
      <Rect x="18" y="10" width="74" height="92" rx="9" fill="#E6EFF0" stroke={ink} strokeWidth="4" />
      <Rect x="29" y="24" width="52" height="36" rx="4" fill={background} opacity="0.7" stroke={ink} strokeWidth="3" />
      <Path d="M39 43 H71" stroke="#FFF9EF" strokeWidth="5" strokeLinecap="round" />
      <Rect x="31" y="72" width="48" height="8" rx="3" fill={ink} />
      <Rect x="39" y="76" width="33" height="17" rx="2" fill="#E9CF9F" stroke={ink} strokeWidth="2" />
    </>}
    {cardId === 'daily-12' && <>
      <Rect x="21" y="17" width="68" height="85" rx="5" fill="#EBF0EE" stroke={ink} strokeWidth="4" />
      <Path d="M55 45 V99 M25 45 H85" stroke={ink} strokeWidth="3" />
      <Path d="M55 12 L45 22 H65Z" fill={background} />
      <Rect x="37" y="56" width="8" height="33" fill={background} opacity="0.4" />
      <Rect x="66" y="56" width="8" height="33" fill={background} opacity="0.4" />
    </>}
    {cardId === 'daily-13' && <>
      <Path d="M10 91 H33 V69 H55 V47 H77 V25 H100" stroke={ink} strokeWidth="10" fill="none" strokeLinejoin="round" />
      <Path d="M12 63 L74 8 H101" stroke={background} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Circle cx="87" cy="12" r="4" fill={ink} />
    </>}
    {cardId === 'stay-14' && <>
      <Rect x="19" y="51" width="73" height="26" rx="6" fill="#F8F5EC" stroke={ink} strokeWidth="3" />
      <Rect x="28" y="30" width="65" height="24" rx="6" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
      <Path d="M24 76 Q23 87 35 87 H86 Q96 87 91 77" fill="#E9E0D0" stroke={ink} strokeWidth="3" />
      <Path d="M38 39 H81 M31 63 H79" stroke={background} strokeWidth="3" opacity="0.6" />
    </>}
    {cardId === 'safety-16' && <>
      <Path d="M12 68 L26 42 H98 L83 69Z" fill="#D3DADA" stroke={ink} strokeWidth="3" />
      <Path d="M23 46 L15 65 M40 45 L34 65 M57 45 L54 65 M75 45 L75 65 M92 45 L96 65" stroke="#FFF9EF" strokeWidth="9" />
      <Circle cx="48" cy="17" r="7" fill={ink} />
      <Path d="M48 25 L54 39 M48 27 L37 39 M52 39 L63 51 M52 39 L41 52" stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none" />
    </>}
  </Svg>;
}

export function SceneVisual({ cardId, category, compact, background, accent, ink }: Props) {
  const spec = sceneSpecById[cardId];
  if (!spec) return null;
  const Subject = iconMap[spec.subject as keyof typeof iconMap];
  const Detail = iconMap[spec.detail as keyof typeof iconMap];
  if (!Subject || !Detail) return null;
  return (
    <View style={[styles.stage, compact && styles.compactStage]} accessible={false}>
      <Background category={category} background={background} accent={accent} ink={ink} />
      <View style={[styles.artDisc, compact && styles.compactDisc]}>
        {['food-5', 'essentials-8', 'daily-12', 'daily-13', 'stay-14', 'safety-16'].includes(cardId)
          ? <BespokeSubject cardId={cardId} ink={ink} background={background} compact={compact} />
          : <Subject size={compact ? 69 : 98} color={ink} strokeWidth={1.65} />}
      </View>
      <View style={[styles.detailDisc, compact && styles.compactDetail, { backgroundColor: background }]}>
        <Detail size={compact ? 24 : 32} color="#FFFFFF" strokeWidth={2.1} />
      </View>
      <View style={[styles.cornerDot, { backgroundColor: background }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: '100%', aspectRatio: 1.62, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  compactStage: { aspectRatio: 1.95, borderRadius: 12 },
  artDisc: { width: 142, height: 142, borderRadius: 71, backgroundColor: 'rgba(255,250,239,0.94)', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.8)', shadowColor: '#223239', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  compactDisc: { width: 102, height: 102, borderRadius: 51, borderWidth: 3 },
  detailDisc: { width: 53, height: 53, borderRadius: 27, position: 'absolute', right: 47, bottom: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFF9EF' },
  compactDetail: { width: 39, height: 39, borderRadius: 20, right: 26, bottom: 9, borderWidth: 2 },
  cornerDot: { width: 10, height: 10, borderRadius: 5, position: 'absolute', left: 19, top: 17, opacity: 0.65 },
});
