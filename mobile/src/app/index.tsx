import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  AppState,
  Image,
  Linking,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createHttpReviewSyncPort } from '../adapters/httpReviewSyncPort';
import { createExpoReviewNotificationPort } from '../adapters/expoReviewNotificationPort';
import { syncReviewReminder } from '../application/reviewReminder';
import { isSyncableSession, syncStudy } from '../application/sync';
import { allCards, cardById, deckById, decks, type Card, type Locale } from '../data/catalog';
import { missions } from '../data/missions';
import { selectLessonCardIds } from '../domain/lessonSelection';
import { isCorrectAnswer, makeQuestions, type PracticeQuestion } from '../domain/practice';
import { recommendations, type Category, type Journey } from '../domain/recommendation';
import { dueCardIds, reviewSchedule, type PracticeEvent } from '../domain/review';
import {
  chooseCard,
  createSession,
  currentCard,
  effectiveChoices,
  nextCard,
  undoChoice,
  type Choice,
  type Session,
} from '../domain/session';
import { unknownCardIds } from '../domain/wordbook';
import { t } from '../i18n/strings';
import { SignVisual } from '../ui/SignVisual';
import { cardPhotos } from '../ui/cardPhotos';

type Route =
  | 'welcome' | 'journey' | 'topic' | 'home' | 'browse' | 'deck'
  | 'learn' | 'quick' | 'detail' | 'pause' | 'results' | 'progress'
  | 'wordbook' | 'wordbookDetail' | 'settings' | 'downloads' | 'report'
  | 'practice' | 'practiceSummary' | 'review' | 'missions' | 'mission';

type Settings = {
  romanization: boolean;
  autoAudio: boolean;
  autoNext: boolean;
  textMode: boolean;
  reviewReminders: boolean;
};

type PracticeRun = {
  kind: 'quiz' | 'review';
  questions: PracticeQuestion[];
  index: number;
  selectedCardId: string | null;
  answers: PracticeEvent[];
};

const STORAGE_KEY = 'signkorea-native-demo-v1';
const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
const initialSettings: Settings = {
  romanization: false,
  autoAudio: false,
  autoNext: false,
  textMode: false,
  reviewReminders: false,
};
const colors = {
  blue: '#1F625E',
  blueSoft: '#E7F2ED',
  ink: '#1A3039',
  muted: '#677679',
  line: '#E7E4DC',
  canvas: '#F7F5EF',
  green: '#235C47',
  amber: '#A95F31',
  white: '#FFFFFF',
};

const heroImage = require('../../assets/hero-seoul.png');

function newId(): string {
  return String(Date.now()) + '-' + Math.random().toString(36).slice(2);
}

function categoryName(category: Category, locale: Locale): string {
  const names: Record<Category, { en: string; ko: string }> = {
    food: { en: 'Food', ko: '음식' },
    transport: { en: 'Transport', ko: '교통' },
    essentials: { en: 'Essentials', ko: '생활 필수' },
    daily: { en: 'Daily life', ko: '일상' },
    shopping: { en: 'Shopping', ko: '쇼핑' },
    stay: { en: 'Stay', ko: '숙박' },
    safety: { en: 'Safety', ko: '안전' },
  };
  return names[category][locale];
}

function wordCount(count: number, locale: Locale): string {
  return locale === 'ko' ? `${count}단어` : `${count} words`;
}

function restoreSession(value: Session, fallback: Category): Session {
  const inferred = value.category ?? value.queue?.[0]?.cardId.split('-')[0];
  const category = decks.find((deck) => deck.id === inferred)?.id ?? fallback;
  return { ...value, id: value.id ?? newId(), category };
}

function Action({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'learn' | 'know' | 'danger';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.button,
        kind === 'primary' && styles.primaryButton,
        kind === 'secondary' && styles.secondaryButton,
        kind === 'ghost' && styles.ghostButton,
        kind === 'learn' && styles.learnButton,
        kind === 'know' && styles.knowButton,
        kind === 'danger' && styles.dangerButton,
        disabled && styles.disabledButton,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          (kind === 'primary' || kind === 'know' || kind === 'danger') && styles.lightButtonText,
          kind === 'learn' && { color: colors.amber },
          kind === 'ghost' && { color: colors.blue },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function SignKoreaApp() {
  const { height: screenHeight } = useWindowDimensions();
  const notificationPort = useMemo(createExpoReviewNotificationPort, []);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [route, setRoute] = useState<Route>('welcome');
  const [locale, setLocale] = useState<Locale>('en');
  const [journey, setJourney] = useState<Journey>('before');
  const [interest, setInterest] = useState<Category | null>(null);
  const [selected, setSelected] = useState<Category>('food');
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [search, setSearch] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [completed, setCompleted] = useState<Session[]>([]);
  const [pastSessions, setPastSessions] = useState<Session[]>([]);
  const [guestId, setGuestId] = useState(newId);
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>([]);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'ok' | 'error'>('idle');
  const [result, setResult] = useState<Session | null>(null);
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [zoomed, setZoomed] = useState(false);
  const [reportType, setReportType] = useState('');
  const [reportText, setReportText] = useState('');
  const [reports, setReports] = useState<{ id: string; cardId: string; type: string; text: string }[]>([]);
  const [dismissedUnknownAt, setDismissedUnknownAt] = useState<Record<string, number>>({});
  const [wordbookCardId, setWordbookCardId] = useState<string | null>(null);
  const [pendingStart, setPendingStart] = useState<Category | null>(null);
  const [practiceEvents, setPracticeEvents] = useState<PracticeEvent[]>([]);
  const [practiceRun, setPracticeRun] = useState<PracticeRun | null>(null);
  const [practiceResult, setPracticeResult] = useState<PracticeRun | null>(null);
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>([]);
  const [missionId, setMissionId] = useState(missions[0].id);
  const [missionAnswerId, setMissionAnswerId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(STORAGE_KEY), __DEV__ ? Linking.getInitialURL() : Promise.resolve(null)])
      .then(([raw, launchUrl]) => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.locale === 'ko' || saved.locale === 'en') setLocale(saved.locale);
        if (saved.journey) setJourney(saved.journey);
        if (saved.interest) setInterest(saved.interest);
        if (saved.selected) setSelected(saved.selected);
        const fallback = deckById.has(saved.selected) ? saved.selected as Category : 'food';
        if (saved.session) setSession(restoreSession(saved.session, fallback));
        if (Array.isArray(saved.completed)) {
          setCompleted(saved.completed.map((entry: Session) => restoreSession(entry, fallback)));
        }
        if (Array.isArray(saved.pastSessions)) {
          setPastSessions(saved.pastSessions.map((entry: Session) => restoreSession(entry, fallback)));
        }
        if (typeof saved.guestId === 'string' && saved.guestId) setGuestId(saved.guestId);
        if (Array.isArray(saved.acknowledgedIds)) {
          setAcknowledgedIds(saved.acknowledgedIds.filter((id: unknown) => typeof id === 'string'));
        }
        if (saved.settings) setSettings({ ...initialSettings, ...saved.settings });
        if (Array.isArray(saved.reports)) setReports(saved.reports);
        if (saved.dismissedUnknownAt && typeof saved.dismissedUnknownAt === 'object') {
          setDismissedUnknownAt(saved.dismissedUnknownAt);
        }
        if (Array.isArray(saved.practiceEvents)) setPracticeEvents(saved.practiceEvents.filter((event: PracticeEvent) => event && typeof event.id === 'string' && typeof event.cardId === 'string' && typeof event.at === 'number' && (event.result === 'good' || event.result === 'again')));
        if (Array.isArray(saved.completedMissionIds)) setCompletedMissionIds(saved.completedMissionIds.filter((id: unknown) => typeof id === 'string'));
        const replayWelcome = __DEV__ && !!launchUrl && /[?&]startScreen=welcome(?:&|$)/.test(launchUrl);
        if (saved.onboarded && !replayWelcome) setRoute('home');
      })
      .catch(() => setToast(t(locale, 'loadFailed')))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') setNow(Date.now()); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        locale, journey, interest, selected, session, completed, pastSessions, guestId, acknowledgedIds, settings, reports, dismissedUnknownAt, practiceEvents, completedMissionIds,
        onboarded: route !== 'welcome' && route !== 'journey' && route !== 'topic',
      }),
    ).catch(() => setToast(t(locale, 'saveFailed')));
  }, [ready, locale, journey, interest, selected, session, completed, pastSessions, guestId, acknowledgedIds, settings, reports, dismissedUnknownAt, practiceEvents, completedMissionIds, route]);

  const activeDeck = deckById.get(selected) ?? decks[0];
  const featuredDeck = (session?.category && deckById.get(session.category)) || activeDeck;
  const resultDeck = (result?.category && deckById.get(result.category)) || activeDeck;
  const activeItem = session ? currentCard(session) : undefined;
  const activeCard = activeItem ? cardById.get(activeItem.cardId) : undefined;
  const visibleDecks = decks.filter((deck) => {
    const matchesCategory = filter === 'all' || deck.id === filter;
    const query = search.trim().toLowerCase();
    const matchesText = !query || [
      deck.title.en, deck.title.ko, categoryName(deck.id, locale),
      ...deck.cards.flatMap((card) => [card.word, card.meaning.en, card.meaning.ko]),
    ].join(' ').toLowerCase().includes(query);
    return matchesCategory && matchesText;
  });
  const sessionHistory = [...completed, ...pastSessions, ...(session ? [session] : [])]
    .sort((left, right) => (left.events[0]?.at ?? 0) - (right.events[0]?.at ?? 0));
  const allHistory = sessionHistory.flatMap(effectiveChoices);
  const learnedCardIds = new Set(allHistory.map((event) => event.cardId));
  const unknownIds = unknownCardIds(sessionHistory, dismissedUnknownAt, practiceEvents);
  const unknownCards = unknownIds.map((id) => cardById.get(id)).filter((card): card is Card => !!card);
  const wordbookCard = wordbookCardId ? cardById.get(wordbookCardId) : undefined;
  const reviewEvents: PracticeEvent[] = [
    ...sessionHistory.flatMap((entry) => effectiveChoices(entry).map((event) => ({ id: event.id, cardId: event.cardId, at: event.at, result: event.choice === 'know' ? 'good' as const : 'again' as const }))),
    ...practiceEvents,
  ];
  const schedule = reviewSchedule(reviewEvents);
  const dueIds = dueCardIds(schedule, now).filter((id) => cardById.has(id));
  const activeMission = missions.find((mission) => mission.id === missionId) ?? missions[0];
  const reminderFingerprint = reviewEvents.map((event) => `${event.id}:${event.at}:${event.result}`).join('|');

  useEffect(() => {
    if (!ready || !settings.reviewReminders) return;
    syncReviewReminder(schedule, Date.now(), locale, true, notificationPort)
      .catch(() => setToast(t(locale, 'reminderFailed')));
  }, [ready, reminderFingerprint, locale, settings.reviewReminders, notificationPort]);

  async function changeReviewReminders(enabled: boolean) {
    if (!enabled) {
      setSettings((old) => ({ ...old, reviewReminders: false }));
      notificationPort.replace(null, locale).catch(() => setToast(t(locale, 'reminderFailed')));
      return;
    }
    try {
      if (await notificationPort.requestPermission()) setSettings((old) => ({ ...old, reviewReminders: true }));
      else setToast(t(locale, 'reminderDenied'));
    } catch {
      setToast(t(locale, 'reminderFailed'));
    }
  }

  function beginQuiz(lesson: Session) {
    const ids = lesson.queue.filter((item) => item.role === 'target').map((item) => item.cardId);
    setPracticeRun({ kind: 'quiz', questions: makeQuestions(ids), index: 0, selectedCardId: null, answers: [] });
    setRoute('practice');
  }

  function beginReview() {
    const questions = dueIds.slice(0, 5).flatMap((id) => {
      const card = cardById.get(id);
      const deck = card ? deckById.get(card.category) : undefined;
      return deck ? makeQuestions(deck.cards.map((item) => item.id)).filter((question) => question.cardId === id) : [];
    });
    if (questions.length === 0) { setRoute('review'); return; }
    setPracticeRun({ kind: 'review', questions, index: 0, selectedCardId: null, answers: [] });
    setRoute('practice');
  }

  function advancePractice() {
    if (!practiceRun?.selectedCardId) return;
    const question = practiceRun.questions[practiceRun.index];
    const nextAnswers = [...practiceRun.answers, {
      id: newId(), cardId: question.cardId, at: Date.now(),
      result: isCorrectAnswer(question, practiceRun.selectedCardId) ? 'good' as const : 'again' as const,
    }];
    if (practiceRun.index + 1 === practiceRun.questions.length) {
      setPracticeEvents((old) => [...old, ...nextAnswers]);
      setPracticeResult({ ...practiceRun, answers: nextAnswers });
      setPracticeRun(null);
      setRoute('practiceSummary');
    } else {
      setPracticeRun({ ...practiceRun, index: practiceRun.index + 1, selectedCardId: null, answers: nextAnswers });
    }
  }

  function openMission(id: string) {
    setMissionId(id);
    setMissionAnswerId(null);
    setRoute('mission');
  }

  function startFresh(deckId: Category) {
    const deck = deckById.get(deckId);
    if (!deck) return;
    if (session?.events.length) setPastSessions((old) => [...old, session]);
    setSelected(deckId);
    const lastSeenAt: Record<string, number> = {};
    for (const event of allHistory) lastSeenAt[event.cardId] = Math.max(lastSeenAt[event.cardId] ?? 0, event.at);
    const nextIds = selectLessonCardIds(deck.cards.map((card) => card.id), lastSeenAt);
    setSession(createSession(nextIds, 5, { id: newId(), category: deckId }));
    setRoute('learn');
  }

  function start(deckId: Category) {
    if (session) {
      setPendingStart(deckId);
      return;
    }
    startFresh(deckId);
  }

  async function syncNow() {
    if (!apiBaseUrl || syncStatus === 'syncing') return;
    setSyncStatus('syncing');
    try {
      const ids = await syncStudy({
        guestId, locale, journey,
        sessions: sessionHistory.filter(isSyncableSession),
        acknowledgedIds,
      }, createHttpReviewSyncPort(apiBaseUrl));
      setAcknowledgedIds(ids);
      setSyncStatus('ok');
      setToast(t(locale, 'syncComplete'));
    } catch {
      setSyncStatus('error');
      setToast(t(locale, 'syncFailed'));
    }
  }

  function choose(choice: Choice) {
    if (!session || !currentCard(session) || session.lastChoice?.cursor === session.cursor) return;
    const next = chooseCard(session, choice, Date.now(), newId());
    setSession(next);
    setRoute(choice === 'know' ? 'quick' : 'detail');
    if (settings.autoAudio) Speech.speak(activeCard?.word ?? '', { language: 'ko-KR' });
  }

  function correctChoice() {
    if (!session || !session.lastChoice) return;
    try {
      const prior = session.events.find((event) => event.id === session.lastChoice?.eventId);
      const undone = undoChoice(session, Date.now(), newId());
      const corrected = chooseCard(
        undone,
        prior?.choice === 'know' ? 'learn' : 'know',
        Date.now(),
        newId(),
      );
      setSession(corrected);
      setRoute(prior?.choice === 'know' ? 'detail' : 'quick');
    } catch {
      setToast(t(locale, 'correctionExpired'));
    }
  }

  function undo() {
    if (!session) return;
    try {
      setSession(undoChoice(session, Date.now(), newId()));
      setRoute('learn');
    } catch {
      setToast(t(locale, 'undoExpired'));
    }
  }

  function advance() {
    if (!session) return;
    const next = nextCard(session);
    if (!currentCard(next)) {
      setResult(next);
      setCompleted((previous) => [...previous, next]);
      setSession(null);
      setRoute('results');
      return;
    }
    setSession(next);
    setRoute('learn');
  }

  function resumeSession() {
    if (!session) return;
    const last = session.events.find((event) => event.id === session.lastChoice?.eventId);
    setRoute(!session.lastChoice ? 'learn' : last?.choice === 'know' ? 'quick' : 'detail');
  }

  useEffect(() => {
    if (route !== 'quick' || !settings.autoNext) return;
    // Keep the full five-second correction window available before advancing.
    const timer = setTimeout(advance, 5200);
    return () => clearTimeout(timer);
  }, [route, settings.autoNext, session]);

  function goBack() {
    if (route === 'learn' || route === 'quick' || route === 'detail') setRoute('pause');
    else if (route === 'practice') setRoute(practiceRun?.kind === 'review' ? 'review' : 'results');
    else if (route === 'practiceSummary') setRoute('home');
    else if (route === 'mission') setRoute('missions');
    else if (route === 'review' || route === 'missions') setRoute('home');
    else if (route === 'topic') setRoute('journey');
    else if (route === 'journey') setRoute('welcome');
    else if (route === 'deck') setRoute('browse');
    else if (route === 'wordbookDetail') setRoute('wordbook');
    else if (route === 'report') setRoute(activeCard ? 'detail' : 'home');
    else setRoute('home');
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route === 'home' || route === 'welcome') return false;
      goBack();
      return true;
    });
    return () => subscription.remove();
  }, [route, session, activeCard, practiceRun]);

  const panResponder = useMemo(
    () => PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => route === 'learn' && Math.abs(gesture.dx) > 18,
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -70) choose('learn');
        if (gesture.dx > 70) choose('know');
      },
    }),
    [route, session, activeCard],
  );

  if (!ready) return <SafeAreaView style={styles.root}><Text style={styles.brand}>SignKorea</Text></SafeAreaView>;

  const header = (title: string, back = true) => (
    <View style={styles.header}>
      {back ? <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={t(locale, 'back')}><Text style={styles.headerSide}>‹</Text></Pressable> : <View style={{ width: 32 }} />}
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 32 }} />
    </View>
  );

  const nav = (active: 'home' | 'browse' | 'wordbook' | 'progress') => (
    <View style={styles.nav}>
      {(['home', 'browse', 'wordbook', 'progress'] as const).map((item) => (
        <Pressable key={item} onPress={() => setRoute(item)} accessibilityRole="tab" accessibilityState={{ selected: active === item }} style={styles.navItem}>
          <Text style={[styles.navIcon, active === item && styles.navActive]}>{item === 'home' ? '⌂' : item === 'browse' ? '▦' : item === 'wordbook' ? '▤' : '◷'}</Text>
          <Text style={[styles.navLabel, active === item && styles.navActive]}>{t(locale, item === 'browse' ? 'explore' : item)}</Text>
        </Pressable>
      ))}
    </View>
  );

  const cardRow = (card: Card) => (
    <View key={card.id} style={styles.wordRow}>
      <View style={styles.wordRowHeading}>
        <Text style={styles.wordKorean}>{card.word}</Text>
        <Text style={styles.wordMeaning}>{card.meaning[locale]}</Text>
      </View>
      <Text style={styles.wordDescription}>{card.context[locale]}</Text>
    </View>
  );

  let body: React.ReactNode;

  if (route === 'welcome') {
    body = (
      <>
        <View style={styles.onboardHero}>
          <Image source={heroImage} resizeMode="cover" style={styles.heroPhoto} />
          <View style={styles.heroShade} />
          <Text style={styles.brand}>SIGNKOREA <Text style={styles.brandMark}>↗</Text></Text>
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>{t(locale, 'heroEyebrow')}</Text>
            <Text style={styles.heroTitle}>{t(locale, 'welcomeTitle')}</Text>
            <Text style={styles.heroBody}>{t(locale, 'welcomeBody')}</Text>
          </View>
        </View>
        <View style={styles.footer}>
          <Text style={styles.sectionLabel}>{t(locale, 'explanationLanguage')}</Text>
          <View style={styles.row}>
            <Action label="English" kind={locale === 'en' ? 'primary' : 'secondary'} onPress={() => setLocale('en')} />
            <Action label="한국어" kind={locale === 'ko' ? 'primary' : 'secondary'} onPress={() => setLocale('ko')} />
          </View>
          <Action label={t(locale, 'continue')} onPress={() => setRoute('journey')} />
        </View>
      </>
    );
  } else if (route === 'journey') {
    body = (
      <>
        {header(t(locale, 'appName'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.step}>STEP 2 OF 3</Text>
          <Text style={styles.heading}>{t(locale, 'journeyTitle')}</Text>
          {([
            ['before', 'journeyBefore'],
            ['in-korea', 'journeyInKorea'],
            ['living', 'journeyLiving'],
            ['exploring', 'journeyExploring'],
          ] as const).map(([value, key]) => (
            <Pressable key={value} onPress={() => setJourney(value)} accessibilityRole="radio" accessibilityState={{ selected: journey === value }} style={[styles.choice, journey === value && styles.choiceSelected]}>
              <Text style={styles.choiceText}>{t(locale, key)}</Text>
              <Text style={styles.radio}>{journey === value ? '◉' : '○'}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'continue')} onPress={() => { setInterest(null); setRoute('topic'); }} /></View>
      </>
    );
  } else if (route === 'topic') {
    body = (
      <>
        {header(t(locale, 'appName'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.step}>STEP 3 OF 3</Text>
          <Text style={styles.heading}>{t(locale, 'topicTitle')}</Text>
          <Text style={styles.bodyText}>{t(locale, 'topicBody')}</Text>
          <View style={styles.topicGrid}>
            {recommendations(journey).map((category) => {
              const deck = deckById.get(category)!;
              return (
                <Pressable key={category} onPress={() => setInterest(category)} accessibilityRole="radio" accessibilityState={{ selected: interest === category }} style={[styles.topicTile, interest === category && styles.choiceSelected]}>
                  <Image source={cardPhotos[deck.cards[0].id]} resizeMode="cover" style={styles.topicPhoto} accessible={false} />
                  <Text style={styles.topicTitle}>{categoryName(category, locale)}</Text>
                  <Text style={styles.topicHint}>{deck.cards.slice(0, 2).map((card) => card.word).join(' · ')}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          {!interest && <Text style={styles.mutedCenter}>{t(locale, 'chooseTopic')}</Text>}
          <Action label={t(locale, 'startLearning')} disabled={!interest} onPress={() => interest && start(interest)} />
        </View>
      </>
    );
  } else if (route === 'home') {
    body = (
      <>
        <View style={styles.homeHeader}>
          <View><Text style={styles.step}>SIGNKOREA</Text><Text style={styles.heading}>{t(locale, 'homeGreeting')}</Text></View>
          <Pressable onPress={() => setRoute('settings')} accessibilityLabel={t(locale, 'settings')}><Text style={styles.headerSide}>⚙</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.featured}>
            <Image source={cardPhotos[featuredDeck.cards[0].id]} resizeMode="cover" style={styles.featuredPhoto} />
            <View style={styles.featuredShade} />
            <Text style={styles.featuredKicker}>{session ? t(locale, 'continueSession') : t(locale, 'fiveSignPractice')}</Text>
            <Text style={styles.featuredTitle}>{featuredDeck.title[locale]}</Text>
            <Text style={styles.whiteCaption}>{session ? `${Math.min(session.cursor + 1, 5)} / 5` : `${wordCount(5, locale)} · 3 ${t(locale, 'minutes')}`}</Text>
            <Action label={(session ? t(locale, 'continueSession') : t(locale, 'startLearning')) + ' →'} kind="secondary" onPress={session ? resumeSession : () => start(selected)} />
          </View>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{t(locale, 'madeForYou')}</Text><Pressable onPress={() => setRoute('browse')}><Text style={styles.link}>{t(locale, 'seeAll')}</Text></Pressable></View>
          {decks.slice(0, 4).map((deck) => (
            <Pressable key={deck.id} onPress={() => { setSelected(deck.id); setRoute('deck'); }} style={styles.deckRow}>
              <Image source={cardPhotos[deck.cards[0].id]} resizeMode="cover" style={styles.deckPhoto} accessible={false} />
              <View style={styles.deckRowText}><Text style={styles.deckTitle}>{deck.title[locale]}</Text><Text style={styles.caption}>{categoryName(deck.id, locale)} · {wordCount(deck.cards.length, locale)}</Text></View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
          {unknownCards.length > 0 && <Pressable style={styles.wordbookCallout} onPress={() => setRoute('wordbook')} accessibilityRole="button"><Text style={styles.wordbookCalloutTitle}>{t(locale, 'wordbook')} · {wordCount(unknownCards.length, locale)}</Text><Text style={styles.wordbookCalloutBody}>{t(locale, 'wordbookCallout')}</Text></Pressable>}
          <Pressable style={styles.reviewCallout} onPress={() => setRoute('review')} accessibilityRole="button"><Text style={styles.reviewCalloutCount}>{dueIds.length}</Text><View style={{ flex: 1, gap: 3 }}><Text style={styles.reviewCalloutTitle}>{t(locale, 'reviewDue')}</Text><Text style={styles.reviewCalloutBody}>{t(locale, dueIds.length ? 'reviewBody' : 'reviewEmpty')}</Text></View><Text style={styles.chevron}>›</Text></Pressable>
          <Pressable style={styles.missionCallout} onPress={() => setRoute('missions')} accessibilityRole="button"><Text style={styles.missionCalloutEyebrow}>{completedMissionIds.length} / {missions.length} · {t(locale, 'missionDone')}</Text><Text style={styles.missionCalloutTitle}>{t(locale, 'missionTitle')} →</Text><Text style={styles.missionCalloutBody}>{t(locale, 'missionBody')}</Text></Pressable>
        </ScrollView>
        {nav('home')}
      </>
    );
  } else if (route === 'browse') {
    body = (
      <>
        {header(t(locale, 'explore'), false)}
        <TextInput value={search} onChangeText={setSearch} placeholder={t(locale, 'search')} accessibilityLabel={t(locale, 'search')} style={styles.search} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
          {(['all', ...decks.map((deck) => deck.id)] as (Category | 'all')[]).map((category) => (
            <Pressable key={category} onPress={() => setFilter(category)} style={[styles.chip, filter === category && styles.activeChip]}>
              <Text style={[styles.chipText, filter === category && styles.activeChipText]}>{category === 'all' ? t(locale, 'all') : categoryName(category, locale)}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView contentContainerStyle={styles.content}>
          {visibleDecks.length === 0 && <View style={styles.empty}><Text style={styles.sectionTitle}>{t(locale, 'noDecks')}</Text><Action label={t(locale, 'clearFilters')} kind="ghost" onPress={() => { setSearch(''); setFilter('all'); }} /></View>}
          {visibleDecks.map((deck) => (
            <Pressable key={deck.id} onPress={() => { setSelected(deck.id); setRoute('deck'); }} style={styles.deckRow}>
              <Image source={cardPhotos[deck.cards[0].id]} resizeMode="cover" style={styles.deckPhoto} accessible={false} />
              <View style={styles.deckRowText}><Text style={styles.deckTitle}>{deck.title[locale]}</Text><Text style={styles.caption}>{categoryName(deck.id, locale)} · {wordCount(deck.cards.length, locale)}</Text></View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </ScrollView>
        {nav('browse')}
      </>
    );
  } else if (route === 'deck') {
    body = (
      <>
        {header(activeDeck.title[locale])}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.deckHero}><SignVisual card={activeDeck.cards[0]} locale={locale} compact /></View>
          <Text style={styles.step}>{categoryName(activeDeck.id, locale).toUpperCase()} · {t(locale, 'beginner')}</Text>
          <Text style={styles.heading}>{activeDeck.title[locale]}</Text>
          <Text style={styles.bodyText}>{activeDeck.description[locale]}</Text>
          <Text style={styles.sectionTitle}>{wordCount(activeDeck.cards.length, locale)}</Text>
          {activeDeck.cards.map(cardRow)}
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'startSession')} onPress={() => start(selected)} /></View>
      </>
    );
  } else if (route === 'learn' && activeCard && session) {
    body = (
      <>
        <View style={styles.sessionHeader}>
          <Pressable onPress={() => setRoute('pause')} accessibilityLabel={t(locale, 'pause')}><Text style={styles.headerSide}>×</Text></Pressable>
          <Text style={styles.headerTitle}>{session.cursor + 1} {t(locale, 'cardOf')} {session.queue.length}</Text>
          <Pressable onPress={() => setRoute('report')} accessibilityLabel={t(locale, 'report')}><Text style={styles.headerSide}>⚑</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.learningContent}>
          <Text style={styles.step}>{categoryName(activeCard.category, locale).toUpperCase()}</Text>
          {settings.textMode ? (
            <View style={[styles.textCard, { minHeight: Math.min(360, Math.max(200, screenHeight - 335)) }]}><Text style={styles.textCardWord}>{activeCard.word}</Text></View>
          ) : (
            <View {...panResponder.panHandlers} style={[styles.learningVisual, { maxWidth: Math.min(300, Math.max(160, (screenHeight - 300) * 0.72)) }]}><SignVisual card={activeCard} locale={locale} concealMeaning onPress={() => setZoomed(true)} /></View>
          )}
          <Text style={styles.learningPrompt}>{t(locale, 'revealHint')}</Text>
          <Text style={styles.mutedCenter}>{t(locale, 'swipeHint')}</Text>
        </ScrollView>
        <View style={[styles.footer, styles.row]}>
          <Action label={'← ' + t(locale, 'learnIt')} kind="learn" onPress={() => choose('learn')} />
          <Action label={t(locale, 'knowIt') + ' →'} kind="know" onPress={() => choose('know')} />
        </View>
      </>
    );
  } else if ((route === 'quick' || route === 'detail') && activeCard && session) {
    body = (
      <>
        {header(route === 'quick' ? t(locale, 'quickTitle') : t(locale, 'detailTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          {!settings.textMode && <View style={styles.detailVisual}><SignVisual card={activeCard} locale={locale} compact onPress={() => setZoomed(true)} /></View>}
          <Text style={styles.answerWord}>{activeCard.word}</Text>
          <Text style={styles.answerMeaning}>{activeCard.meaning[locale]}</Text>
          {settings.romanization && <Text style={styles.caption}>{activeCard.roman}</Text>}
          <Action label={t(locale, 'listen')} kind="secondary" onPress={() => Speech.speak(activeCard.word, { language: 'ko-KR' })} />
          <Text style={styles.sectionTitle}>{t(locale, 'inContext')}</Text>
          <View style={styles.context}><Text style={styles.bodyText}>{activeCard.context[locale]}</Text></View>
          <Pressable onPress={() => setRoute('report')}><Text style={styles.link}>{t(locale, 'report')}</Text></Pressable>
        </ScrollView>
        <View style={styles.footer}>
          <View style={styles.row}>
            <Action label={t(locale, 'correct')} kind="secondary" onPress={correctChoice} />
            <Action label={t(locale, 'undo')} kind="ghost" onPress={undo} />
          </View>
          <Action label={t(locale, 'nextSign')} onPress={advance} />
        </View>
      </>
    );
  } else if (route === 'pause') {
    body = (
      <>
        {header(t(locale, 'pause'))}
        <View style={styles.centerContent}>
          <Text style={styles.heroEmoji}>Ⅱ</Text>
          <Text style={styles.heading}>{t(locale, 'pause')}</Text>
          <Text style={styles.bodyText}>{t(locale, 'offlineNotice')}</Text>
          <Action label={t(locale, 'keepLearning')} onPress={resumeSession} />
          <Action label={t(locale, 'saveExit')} kind="secondary" onPress={() => setRoute('home')} />
          <Action label={t(locale, 'discard')} kind="danger" onPress={() => { setSession(null); setRoute('home'); }} />
        </View>
      </>
    );
  } else if (route === 'results' && result) {
    const events = effectiveChoices(result);
    body = (
      <>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.resultHero}><Text style={styles.heroEmoji}>✓</Text><Text style={styles.heading}>{t(locale, 'resultTitle')}</Text></View>
          <View style={styles.metrics}>
            <View style={styles.metric}><Text style={styles.metricValue}>{events.length}</Text><Text style={styles.caption}>{t(locale, 'seen')}</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{events.filter((event) => event.choice === 'know').length}</Text><Text style={styles.caption}>{t(locale, 'known')}</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{events.filter((event) => event.choice === 'learn').length}</Text><Text style={styles.caption}>{t(locale, 'learned')}</Text></View>
          </View>
          <Text style={styles.sectionTitle}>{resultDeck.title[locale]}</Text>
          {result.queue.filter((item) => item.role === 'target').map((item) => cardById.get(item.cardId)).filter((card): card is Card => !!card).map(cardRow)}
        </ScrollView>
        <View style={styles.footer}>
          <Action label={t(locale, 'quizStart')} onPress={() => beginQuiz(result)} />
          {unknownCards.length > 0 && <Action label={`${t(locale, 'viewWordbook')} (${unknownCards.length})`} kind="secondary" onPress={() => setRoute('wordbook')} />}
          <View style={styles.row}><Action label={t(locale, 'done')} onPress={() => setRoute('home')} /><Action label={t(locale, 'practiceAgain')} kind="secondary" onPress={() => startFresh(resultDeck.id)} /></View>
        </View>
      </>
    );
  } else if (route === 'practice' && practiceRun) {
    const question = practiceRun.questions[practiceRun.index];
    const card = cardById.get(question.cardId)!;
    const answered = practiceRun.selectedCardId !== null;
    const correct = answered && isCorrectAnswer(question, practiceRun.selectedCardId!);
    body = (
      <>
        {header(t(locale, practiceRun.kind === 'review' ? 'reviewTitle' : 'quizTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.step}>{practiceRun.index + 1} / {practiceRun.questions.length}</Text>
          <Text style={styles.heading}>{t(locale, 'quizPrompt')}</Text>
          <View style={styles.practiceVisual}><SignVisual card={card} locale={locale} compact concealMeaning /></View>
          {question.optionCardIds.map((id) => {
            const option = cardById.get(id)!;
            const selectedOption = practiceRun.selectedCardId === id;
            const correctOption = answered && id === question.cardId;
            return <Pressable key={id} disabled={answered} onPress={() => setPracticeRun({ ...practiceRun, selectedCardId: id })} accessibilityRole="button" accessibilityState={{ selected: selectedOption }} style={[styles.answerOption, correctOption && styles.answerCorrect, answered && selectedOption && !correctOption && styles.answerIncorrect]}><Text style={styles.answerOptionText}>{option.meaning[locale]}</Text><Text style={styles.answerIndicator}>{correctOption ? '✓' : selectedOption ? '•' : '○'}</Text></Pressable>;
          })}
          {answered && <View style={[styles.feedback, correct ? styles.feedbackGood : styles.feedbackAgain]}><Text style={styles.feedbackTitle}>{t(locale, correct ? 'quizCorrect' : 'quizWrong')}{correct ? '' : ` ${card.meaning[locale]}`}</Text><Text style={styles.bodyText}>{card.context[locale]}</Text></View>}
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, practiceRun.index + 1 === practiceRun.questions.length ? 'quizFinish' : 'quizNext')} disabled={!answered} onPress={advancePractice} /></View>
      </>
    );
  } else if (route === 'practiceSummary' && practiceResult) {
    const correctCount = practiceResult.answers.filter((answer) => answer.result === 'good').length;
    body = (
      <>
        {header(t(locale, practiceResult.kind === 'review' ? 'reviewTitle' : 'quizTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.resultHero}><Text style={styles.heroEmoji}>{correctCount === practiceResult.answers.length ? '✦' : '✓'}</Text><Text style={styles.heading}>{t(locale, 'quizResult')}</Text><Text style={styles.score}>{correctCount} / {practiceResult.answers.length}</Text><Text style={styles.caption}>{t(locale, 'quizScore')}</Text></View>
          {practiceResult.answers.map((answer) => {
            const card = cardById.get(answer.cardId);
            return card && <View key={answer.id} style={styles.summaryRow}><Text style={styles.summaryStatus}>{answer.result === 'good' ? '✓' : '↻'}</Text><View style={{ flex: 1 }}><Text style={styles.wordKorean}>{card.word}</Text><Text style={styles.wordbookMeaning}>{card.meaning[locale]}</Text></View></View>;
          })}
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'done')} onPress={() => setRoute('home')} /><Action label={t(locale, 'reviewStart')} kind="secondary" onPress={() => setRoute('review')} /></View>
      </>
    );
  } else if (route === 'review') {
    body = (
      <>
        {header(t(locale, 'reviewTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.step}>{t(locale, 'reviewDue')} · {wordCount(dueIds.length, locale)}</Text>
          <Text style={styles.heading}>{t(locale, 'reviewTitle')}</Text>
          <Text style={styles.bodyText}>{dueIds.length ? t(locale, 'reviewBody') : t(locale, 'reviewEmpty')}</Text>
          {dueIds.map((id) => { const card = cardById.get(id)!; return <View key={id} style={styles.wordbookRow}><Image source={cardPhotos[id]} style={styles.wordbookThumb} resizeMode="cover" /><View style={styles.wordbookRowText}><Text style={styles.wordKorean}>{card.word}</Text><Text style={styles.caption}>{categoryName(card.category, locale)}</Text></View></View>; })}
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'reviewStart')} disabled={!dueIds.length} onPress={beginReview} /><Action label={t(locale, 'explore')} kind="secondary" onPress={() => setRoute('browse')} /></View>
      </>
    );
  } else if (route === 'missions') {
    body = (
      <>
        {header(t(locale, 'missionTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.heading}>{t(locale, 'missionTitle')}</Text>
          <Text style={styles.bodyText}>{t(locale, 'missionBody')}</Text>
          <Text style={styles.sectionLabel}>{t(locale, 'missionDone')} · {completedMissionIds.length} / {missions.length}</Text>
          {missions.map((mission) => <Pressable key={mission.id} onPress={() => openMission(mission.id)} accessibilityRole="button" style={styles.deckRow}><Image source={cardPhotos[mission.correctCardId]} resizeMode="cover" style={styles.deckPhoto} accessible={false} /><View style={styles.deckRowText}><Text style={styles.deckTitle}>{categoryName(mission.category, locale)}</Text><Text style={styles.caption} numberOfLines={2}>{mission.prompt[locale]}</Text></View><Text style={styles.chevron}>{completedMissionIds.includes(mission.id) ? '✓' : '›'}</Text></Pressable>)}
        </ScrollView>
      </>
    );
  } else if (route === 'mission') {
    const success = missionAnswerId === activeMission.correctCardId;
    const correctCard = cardById.get(activeMission.correctCardId)!;
    body = (
      <>
        {header(t(locale, 'missionTitle'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.step}>{categoryName(activeMission.category, locale).toUpperCase()}</Text>
          <Text style={styles.heading}>{activeMission.prompt[locale]}</Text>
          <Text style={styles.bodyText}>{t(locale, 'missionBody')}</Text>
          <View style={styles.missionGrid}>
            {activeMission.optionCardIds.map((id) => {
              const card = cardById.get(id)!;
              return <Pressable key={id} disabled={!!missionAnswerId} onPress={() => { setMissionAnswerId(id); if (id === activeMission.correctCardId) setCompletedMissionIds((old) => old.includes(activeMission.id) ? old : [...old, activeMission.id]); }} accessibilityRole="button" accessibilityLabel={card.word} style={[styles.missionTile, missionAnswerId === id && (success ? styles.answerCorrect : styles.answerIncorrect)]}><Image source={cardPhotos[id]} resizeMode="cover" style={styles.missionImage} /><Text style={styles.missionWord}>{card.word}</Text></Pressable>;
            })}
          </View>
          {!!missionAnswerId && <View style={[styles.feedback, success ? styles.feedbackGood : styles.feedbackAgain]}><Text style={styles.feedbackTitle}>{t(locale, success ? 'missionCorrect' : 'missionWrong')}</Text>{success && <><Text style={styles.answerMeaning}>{correctCard.meaning[locale]}</Text><Text style={styles.bodyText}>{correctCard.context[locale]}</Text><Action label={t(locale, 'listen')} kind="secondary" onPress={() => Speech.speak(correctCard.word, { language: 'ko-KR' })} /></>}</View>}
        </ScrollView>
        {!!missionAnswerId && <View style={styles.footer}><Action label={t(locale, success ? 'missionNext' : 'missionRetry')} onPress={() => { if (!success) { setMissionAnswerId(null); return; } const next = missions.find((item) => !completedMissionIds.includes(item.id)); if (next) openMission(next.id); else setRoute('missions'); }} /></View>}
      </>
    );
  } else if (route === 'wordbook') {
    body = (
      <>
        {header(t(locale, 'wordbook'), false)}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.heading}>{t(locale, 'wordbookTitle')}</Text>
          <Text style={styles.bodyText}>{t(locale, 'wordbookBody')}</Text>
          {unknownCards.length > 0 && <Text style={styles.sectionLabel}>{wordCount(unknownCards.length, locale)}</Text>}
          {unknownCards.map((card) => (
            <Pressable key={card.id} style={styles.wordbookRow} onPress={() => { setWordbookCardId(card.id); setRoute('wordbookDetail'); }} accessibilityRole="button" accessibilityLabel={`${card.word} · ${card.meaning[locale]}`}>
              {cardPhotos[card.id] && <Image source={cardPhotos[card.id]} style={styles.wordbookThumb} resizeMode="cover" />}
              <View style={styles.wordbookRowText}><Text style={styles.wordKorean}>{card.word}</Text><Text style={styles.wordbookMeaning}>{card.meaning[locale]}</Text><Text style={styles.caption}>{categoryName(card.category, locale)}</Text></View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
          {unknownCards.length === 0 && <View style={styles.wordbookEmpty}><Text style={styles.wordbookEmptyIcon}>✓</Text><Text style={styles.sectionTitle}>{t(locale, 'wordbookEmptyTitle')}</Text><Text style={styles.bodyText}>{t(locale, 'wordbookEmptyBody')}</Text><Action label={t(locale, 'explore')} onPress={() => setRoute('browse')} /></View>}
        </ScrollView>
        {nav('wordbook')}
      </>
    );
  } else if (route === 'wordbookDetail' && wordbookCard) {
    body = (
      <>
        {header(t(locale, 'wordbook'))}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.wordbookDetailVisual}><SignVisual card={wordbookCard} locale={locale} compact /></View>
          <Text style={styles.step}>{categoryName(wordbookCard.category, locale).toUpperCase()}</Text>
          <Text style={styles.answerWord}>{wordbookCard.word}</Text>
          <Text style={styles.answerMeaning}>{wordbookCard.meaning[locale]}</Text>
          {settings.romanization && <Text style={styles.caption}>{wordbookCard.roman}</Text>}
          <View style={styles.context}><Text style={styles.bodyText}>{wordbookCard.context[locale]}</Text></View>
          <Action label={t(locale, 'listen')} kind="secondary" onPress={() => Speech.speak(wordbookCard.word, { language: 'ko-KR' })} />
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'markKnown')} onPress={() => { const at = Date.now(); setDismissedUnknownAt((old) => ({ ...old, [wordbookCard.id]: at })); setPracticeEvents((old) => [...old, { id: newId(), cardId: wordbookCard.id, at, result: 'good' }]); setRoute('wordbook'); }} /></View>
      </>
    );
  } else if (route === 'progress') {
    body = (
      <>
        {header(t(locale, 'progress'), false)}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.metrics}><View style={styles.metric}><Text style={styles.metricValue}>{learnedCardIds.size}</Text><Text style={styles.caption}>{t(locale, 'seen')}</Text></View><View style={styles.metric}><Text style={styles.metricValue}>{completed.length}</Text><Text style={styles.caption}>{t(locale, 'resultTitle')}</Text></View></View>
          <Text style={styles.sectionTitle}>{t(locale, 'byCategory')}</Text>
          {decks.map((deck) => {
            const count = deck.cards.filter((card) => learnedCardIds.has(card.id)).length;
            return <View key={deck.id} style={styles.progressRow}><Text style={styles.deckTitle}>{categoryName(deck.id, locale)}</Text><Text style={styles.caption}>{count} / {deck.cards.length}</Text><View style={styles.progressTrack}><View style={[styles.progressFill, { width: (count / deck.cards.length * 100 + '%') as any }]} /></View></View>;
          })}
          {allHistory.length === 0 && <Text style={styles.mutedCenter}>{t(locale, 'noProgress')}</Text>}
          <Pressable style={styles.wordbookCallout} onPress={() => setRoute('wordbook')} accessibilityRole="button"><Text style={styles.wordbookCalloutTitle}>{t(locale, 'wordbook')} · {wordCount(unknownCards.length, locale)}</Text><Text style={styles.wordbookCalloutBody}>{t(locale, 'wordbookCallout')}</Text></Pressable>
          <Pressable style={styles.reviewCallout} onPress={() => setRoute('review')} accessibilityRole="button"><Text style={styles.reviewCalloutCount}>{dueIds.length}</Text><View style={{ flex: 1, gap: 3 }}><Text style={styles.reviewCalloutTitle}>{t(locale, 'reviewDue')}</Text><Text style={styles.reviewCalloutBody}>{t(locale, 'reviewBody')}</Text></View><Text style={styles.chevron}>›</Text></Pressable>
          <Pressable style={styles.missionCallout} onPress={() => setRoute('missions')} accessibilityRole="button"><Text style={styles.missionCalloutEyebrow}>{completedMissionIds.length} / {missions.length} · {t(locale, 'missionDone')}</Text><Text style={styles.missionCalloutTitle}>{t(locale, 'missionTitle')} →</Text></Pressable>
        </ScrollView>
        {nav('progress')}
      </>
    );
  } else if (route === 'settings') {
    body = (
      <>
        {header(t(locale, 'settings'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.sectionTitle}>{t(locale, 'language')}</Text>
          <View style={styles.row}><Action label="English" kind={locale === 'en' ? 'primary' : 'secondary'} onPress={() => { setLocale('en'); setToast(''); }} /><Action label="한국어" kind={locale === 'ko' ? 'primary' : 'secondary'} onPress={() => { setLocale('ko'); setToast(''); }} /></View>
          <Text style={styles.sectionTitle}>{t(locale, 'settings')}</Text>
          {([
            ['romanization', 'romanization'],
            ['autoAudio', 'autoAudio'],
            ['autoNext', 'autoNext'],
            ['textMode', 'textMode'],
            ['reviewReminders', 'reviewReminderSetting'],
          ] as const).map(([key, label]) => (
            <View key={key} style={styles.settingRow}><Text style={styles.choiceText}>{t(locale, label)}</Text><Switch value={settings[key]} disabled={key === 'reviewReminders' && Platform.OS === 'web'} onValueChange={(value) => key === 'reviewReminders' ? changeReviewReminders(value) : setSettings((old) => ({ ...old, [key]: value }))} /></View>
          ))}
          {Platform.OS === 'web' && <Text style={styles.caption}>{t(locale, 'reminderMobileOnly')}</Text>}
          <Pressable style={styles.settingRow} onPress={() => setRoute('downloads')}><Text style={styles.choiceText}>{t(locale, 'offlineDownloads')}</Text><Text style={styles.chevron}>›</Text></Pressable>
          {apiBaseUrl && <><Text style={styles.sectionTitle}>{t(locale, 'syncTitle')}</Text><Text style={styles.bodyText}>{t(locale, 'syncAvailable')}</Text><Action label={syncStatus === 'syncing' ? t(locale, 'syncing') : t(locale, 'syncNow')} disabled={syncStatus === 'syncing'} onPress={syncNow} /></>}
        </ScrollView>
      </>
    );
  } else if (route === 'downloads') {
    body = (
      <>
        {header(t(locale, 'offlineDownloads'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.heading}>{t(locale, 'downloaded')}</Text>
          <Text style={styles.bodyText}>{t(locale, 'offlineLibraryBody')}</Text>
          {decks.map((deck) => <View key={deck.id} style={styles.deckRow}><Image source={cardPhotos[deck.cards[0].id]} resizeMode="cover" style={styles.deckPhoto} accessible={false} /><View style={styles.deckRowText}><Text style={styles.deckTitle}>{deck.title[locale]}</Text><Text style={styles.caption}>{wordCount(deck.cards.length, locale)}</Text></View><Text style={{ color: colors.green }}>✓</Text></View>)}
          <Text style={styles.caption}>{t(locale, 'progressKept')}</Text>
        </ScrollView>
      </>
    );
  } else if (route === 'report') {
    body = (
      <>
        {header(t(locale, 'report'))}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.heading}>{t(locale, 'report')}</Text>
          <Text style={styles.bodyText}>{activeCard?.word ?? activeDeck.cards[0].word}</Text>
          {[t(locale, 'reportWrong'), t(locale, 'reportImage'), t(locale, 'reportAudio'), t(locale, 'reportOther')].map((option) => (
            <Pressable key={option} onPress={() => setReportType(option)} style={[styles.choice, reportType === option && styles.choiceSelected]}><Text style={styles.choiceText}>{option}</Text><Text style={styles.radio}>{reportType === option ? '◉' : '○'}</Text></Pressable>
          ))}
          <TextInput value={reportText} onChangeText={setReportText} maxLength={300} multiline placeholder={t(locale, 'reportDetails')} style={styles.reportInput} />
          <Text style={styles.caption}>{reportText.length} / 300</Text>
        </ScrollView>
        <View style={styles.footer}><Action label={t(locale, 'submitReport')} disabled={!reportType} onPress={() => {
          if (!reportType) return;
          setReports((old) => [...old, { id: newId(), cardId: activeCard?.id ?? activeDeck.cards[0].id, type: reportType, text: reportText }]);
          setReportType(''); setReportText(''); setToast(t(locale, 'reportSaved')); setRoute(activeCard ? 'detail' : 'home');
        }} /></View>
      </>
    );
  } else {
    body = <View style={styles.centerContent}><Text style={styles.heading}>{t(locale, 'appName')}</Text><Action label={t(locale, 'home')} onPress={() => setRoute('home')} /></View>;
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      {body}
      {!!toast && <Pressable style={styles.toast} onPress={() => setToast('')}><Text style={styles.toastText}>{toast}</Text></Pressable>}
      <Modal visible={zoomed} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.zoomContent}>
            {activeCard && <SignVisual card={activeCard} locale={locale} concealMeaning={route === 'learn'} />}
            <Action label={t(locale, 'close')} onPress={() => setZoomed(false)} />
          </View>
        </View>
      </Modal>
      <Modal visible={!!pendingStart} transparent animationType="fade" onRequestClose={() => setPendingStart(null)}>
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.sectionTitle}>{t(locale, 'replaceLessonTitle')}</Text>
            <Text style={styles.bodyText}>{t(locale, 'replaceLessonBody')}</Text>
            <Action label={t(locale, 'keepCurrent')} kind="secondary" onPress={() => { setPendingStart(null); resumeSession(); }} />
            <Action label={t(locale, 'startNewLesson')} onPress={() => { const next = pendingStart; setPendingStart(null); if (next) startFresh(next); }} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: colors.canvas },
  content: { padding: 20, paddingBottom: 34, gap: 14 },
  centerContent: { flex: 1, justifyContent: 'center', padding: 24, gap: 18 },
  onboardHero: { flex: 1, margin: 14, marginBottom: 0, padding: 24, borderRadius: 26, overflow: 'hidden', justifyContent: 'space-between', minHeight: 260 },
  heroPhoto: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: undefined, height: undefined },
  heroShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(12,32,43,0.34)' },
  brand: { color: colors.white, fontSize: 18, fontWeight: '900', letterSpacing: 2.2 },
  brandMark: { color: '#F3BF83', fontSize: 20 },
  heroCopy: { gap: 12, maxWidth: 420 },
  heroEmoji: { fontSize: 64, color: colors.blue, fontWeight: '900', textAlign: 'center' },
  heroEyebrow: { color: '#F3D5AD', fontSize: 10, fontWeight: '900', letterSpacing: 2.1 },
  heroTitle: { color: colors.white, fontSize: 35, lineHeight: 42, fontWeight: '900', letterSpacing: -1.2 },
  heroBody: { color: '#F5F3EA', fontSize: 15, lineHeight: 23, fontWeight: '600' },
  heading: { color: colors.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.7 },
  bodyText: { color: colors.muted, fontSize: 15, lineHeight: 23 },
  caption: { color: colors.muted, fontSize: 12 },
  step: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  sectionLabel: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 10 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  footer: { paddingHorizontal: 18, paddingVertical: 14, gap: 11, borderTopWidth: 1, borderColor: colors.line, backgroundColor: '#FFFDF8' },
  button: { minHeight: 52, minWidth: 96, flexGrow: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: colors.line },
  primaryButton: { backgroundColor: colors.blue, borderColor: colors.blue },
  secondaryButton: { backgroundColor: '#FFFDF8' },
  ghostButton: { backgroundColor: colors.white, borderColor: colors.white },
  learnButton: { backgroundColor: '#FFF0DF', borderColor: '#E7C7A5' },
  knowButton: { backgroundColor: colors.green, borderColor: colors.green },
  dangerButton: { backgroundColor: '#B42318', borderColor: '#B42318' },
  disabledButton: { opacity: 0.45 },
  buttonText: { color: colors.ink, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  lightButtonText: { color: colors.white },
  header: { height: 52, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: colors.line },
  headerTitle: { color: colors.ink, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  headerSide: { width: 32, textAlign: 'center', color: colors.ink, fontSize: 28, fontWeight: '500' },
  choice: { minHeight: 72, padding: 18, borderRadius: 17, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFDF8' },
  choiceSelected: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  choiceText: { color: colors.ink, fontWeight: '700', fontSize: 15, flexShrink: 1 },
  radio: { color: colors.blue, fontSize: 22 },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  topicTile: { width: '48%', minHeight: 180, borderWidth: 1, borderColor: colors.line, borderRadius: 19, padding: 12, gap: 8, backgroundColor: '#FFFDF8' },
  topicPhoto: { width: '100%', height: 92, borderRadius: 11, backgroundColor: colors.blueSoft },
  topicTitle: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  topicHint: { color: colors.muted, fontSize: 11 },
  mutedCenter: { textAlign: 'center', color: colors.muted, fontSize: 12 },
  homeHeader: { padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFDF8' },
  resume: { backgroundColor: colors.green, padding: 17, borderRadius: 15, gap: 3 },
  resumeTitle: { color: colors.white, fontSize: 16, fontWeight: '800' },
  featured: { backgroundColor: colors.blue, borderRadius: 22, padding: 22, gap: 11, overflow: 'hidden', minHeight: 195, justifyContent: 'flex-end' },
  featuredPhoto: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: undefined, height: undefined },
  featuredShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(10,32,43,0.57)' },
  featuredKicker: { color: '#F4D9B8', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  featuredTitle: { color: colors.white, fontSize: 24, fontWeight: '900' },
  whiteCaption: { color: '#F1F2EA', fontSize: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  link: { color: colors.blue, fontWeight: '700', fontSize: 13 },
  deckRow: { borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: '#FFFDF8' },
  wordbookCallout: { borderRadius: 17, backgroundColor: '#E7F2ED', padding: 18, gap: 5, borderWidth: 1, borderColor: '#C4DDD2' },
  wordbookCalloutTitle: { color: colors.green, fontSize: 17, fontWeight: '900' },
  wordbookCalloutBody: { color: colors.ink, fontSize: 13, lineHeight: 19 },
  reviewCallout: { flexDirection: 'row', alignItems: 'center', gap: 13, borderRadius: 18, padding: 16, backgroundColor: '#EDF2FC', borderWidth: 1, borderColor: '#D5E1F0' },
  reviewCalloutCount: { minWidth: 44, minHeight: 44, paddingHorizontal: 7, textAlign: 'center', textAlignVertical: 'center', borderRadius: 13, overflow: 'hidden', backgroundColor: '#D6E6FA', color: '#214E79', fontSize: 22, fontWeight: '900' },
  reviewCalloutTitle: { color: '#214E79', fontSize: 16, fontWeight: '900' },
  reviewCalloutBody: { color: colors.ink, fontSize: 12, lineHeight: 17 },
  missionCallout: { borderRadius: 18, backgroundColor: '#294E4C', padding: 20, gap: 6 },
  missionCalloutEyebrow: { color: '#D7E9DD', fontSize: 11, fontWeight: '800' },
  missionCalloutTitle: { color: colors.white, fontSize: 19, fontWeight: '900' },
  missionCalloutBody: { color: '#E4F0E9', fontSize: 13, lineHeight: 19 },
  wordbookRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 10, backgroundColor: '#FFFDF8' },
  wordbookThumb: { width: 66, height: 66, borderRadius: 11, backgroundColor: colors.blueSoft },
  wordbookRowText: { flex: 1, gap: 3 },
  wordbookMeaning: { color: colors.ink, fontSize: 13, lineHeight: 18 },
  wordbookEmpty: { alignItems: 'center', padding: 24, paddingTop: 50, gap: 14 },
  wordbookEmptyIcon: { color: colors.green, fontSize: 40, fontWeight: '900' },
  wordbookDetailVisual: { width: 190, aspectRatio: 1122 / 1402, overflow: 'hidden', alignSelf: 'center', borderRadius: 16 },
  deckPhoto: { width: 70, height: 70, borderRadius: 11, backgroundColor: colors.blueSoft },
  deckRowText: { flex: 1, gap: 5 },
  deckTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  chevron: { color: colors.muted, fontSize: 24 },
  nav: { minHeight: 64, borderTopWidth: 1, borderColor: colors.line, flexDirection: 'row', backgroundColor: '#FFFDF8' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { color: colors.muted, fontSize: 23 },
  navLabel: { color: colors.muted, fontSize: 11 },
  navActive: { color: colors.blue, fontWeight: '800' },
  search: { marginHorizontal: 16, marginTop: 10, borderRadius: 12, backgroundColor: colors.canvas, minHeight: 46, paddingHorizontal: 15, fontSize: 14 },
  chipScroll: { flexGrow: 0, maxHeight: 56 },
  chips: { paddingHorizontal: 16, alignItems: 'center', gap: 7 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: colors.line },
  activeChip: { backgroundColor: colors.blue, borderColor: colors.blue },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  activeChipText: { color: colors.white },
  empty: { alignItems: 'center', paddingVertical: 60 },
  deckHero: { width: 200, aspectRatio: 1122 / 1402, alignSelf: 'center', overflow: 'hidden', borderRadius: 15 },
  wordRow: { paddingVertical: 13, paddingHorizontal: 15, borderRadius: 12, backgroundColor: colors.canvas, gap: 6 },
  wordRowHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  wordKorean: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  wordMeaning: { color: colors.muted, fontSize: 13, flexShrink: 1, textAlign: 'right' },
  wordDescription: { color: colors.ink, fontSize: 13, lineHeight: 19 },
  sessionHeader: { height: 52, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  learningContent: { padding: 16, alignItems: 'center', gap: 12 },
  learningVisual: { width: '100%', maxWidth: 300, alignSelf: 'center' },
  learningInfo: { width: '100%', maxWidth: 380, backgroundColor: colors.canvas, borderRadius: 14, padding: 14, gap: 4 },
  learningInfoWord: { color: colors.ink, fontSize: 23, fontWeight: '900' },
  learningInfoMeaning: { color: colors.blue, fontSize: 15, fontWeight: '800' },
  learningInfoContext: { color: colors.ink, fontSize: 13, lineHeight: 19 },
  learningPrompt: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 310 },
  practiceVisual: { width: 164, aspectRatio: 1122 / 1402, alignSelf: 'center', overflow: 'hidden', borderRadius: 17, marginVertical: 4 },
  answerOption: { minHeight: 59, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFDF8', paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  answerCorrect: { backgroundColor: '#E3F2E8', borderColor: '#65A57B' },
  answerIncorrect: { backgroundColor: '#FCEBE7', borderColor: '#D47E72' },
  answerOptionText: { color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: '700', flex: 1 },
  answerIndicator: { color: colors.blue, fontSize: 20, fontWeight: '900' },
  feedback: { borderRadius: 16, padding: 16, gap: 7 },
  feedbackGood: { backgroundColor: '#E3F2E8' },
  feedbackAgain: { backgroundColor: '#FFF0DF' },
  feedbackTitle: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  score: { color: colors.blue, fontSize: 37, fontWeight: '900' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, borderRadius: 14, backgroundColor: '#FFFDF8', borderWidth: 1, borderColor: colors.line },
  summaryStatus: { color: colors.green, fontSize: 24, fontWeight: '900', width: 28 },
  missionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 11, marginVertical: 8 },
  missionTile: { width: '46%', minHeight: 202, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFDF8', borderRadius: 16, padding: 7, gap: 8 },
  missionImage: { width: '100%', height: 153, borderRadius: 11, backgroundColor: colors.blueSoft },
  missionWord: { color: colors.ink, textAlign: 'center', fontSize: 17, fontWeight: '900' },
  textCard: { width: '100%', minHeight: 360, borderRadius: 19, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' },
  textCardWord: { color: colors.ink, fontSize: 48, fontWeight: '900' },
  detailVisual: { width: 160, aspectRatio: 1122 / 1402, overflow: 'hidden', alignSelf: 'center', borderRadius: 15 },
  answerWord: { color: colors.ink, fontSize: 34, fontWeight: '900' },
  answerMeaning: { color: colors.blue, fontSize: 18, fontWeight: '700' },
  context: { borderRadius: 14, padding: 16, backgroundColor: colors.canvas },
  resultHero: { alignItems: 'center', paddingVertical: 30, gap: 8 },
  metrics: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, alignItems: 'center', backgroundColor: colors.canvas, borderRadius: 13, paddingVertical: 16 },
  metricValue: { color: colors.ink, fontSize: 22, fontWeight: '900' },
  progressRow: { padding: 12, borderRadius: 13, borderWidth: 1, borderColor: colors.line, gap: 8 },
  progressTrack: { height: 7, borderRadius: 5, backgroundColor: colors.canvas, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.blue },
  settingRow: { minHeight: 62, paddingHorizontal: 14, borderRadius: 13, backgroundColor: colors.canvas, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reportInput: { minHeight: 100, borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12, textAlignVertical: 'top' },
  toast: { position: 'absolute', bottom: 80, left: 16, right: 16, backgroundColor: colors.ink, borderRadius: 12, padding: 14 },
  toastText: { color: colors.white, fontSize: 13, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 16 },
  zoomContent: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: 14 },
  confirmBackdrop: { flex: 1, backgroundColor: 'rgba(16,36,39,0.6)', justifyContent: 'center', padding: 20 },
  confirmCard: { width: '100%', maxWidth: 420, alignSelf: 'center', borderRadius: 22, padding: 22, gap: 16, backgroundColor: '#FFFDF8' },
});
