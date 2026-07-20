import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
import { saveUser, setOnboarded } from '../services/storage';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

// ── Slide data ─────────────────────────────────────────────────────────────────

interface SlideData {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
}

const slides: SlideData[] = [
  {
    id: '1',
    emoji: '\uD83D\uDCF8',
    title: 'Snap your notes',
    subtitle:
      'Photograph any textbook page or handwritten notes \u2014 Flaro\'s AI handles the rest.',
  },
  {
    id: '2',
    emoji: '\u2728',
    title: 'AI creates cards',
    subtitle:
      'In seconds, your notes become 8\u201320 ready-to-study flashcards. No typing required.',
  },
  {
    id: '3',
    emoji: '\u2B50',
    title: 'Ace your exam',
    subtitle:
      "Study with smart streaks, track accuracy, and earn credits. You've got this.",
  },
];

// ── Dot indicators ─────────────────────────────────────────────────────────────

function DotIndicators({
  total,
  activeIndex,
}: {
  total: number;
  activeIndex: number;
}) {
  return (
    <View style={dotStyles.container}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            dotStyles.dot,
            i === activeIndex ? dotStyles.active : dotStyles.inactive,
          ]}
        />
      ))}
    </View>
  );
}

const dotStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  active: {
    backgroundColor: '#4F3FD4',
  },
  inactive: {
    backgroundColor: '#CECBF6',
  },
});

// ── Main Onboarding Screen ─────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const flatListRef = useRef<FlatList<SlideData>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showNameInput, setShowNameInput] = useState(false);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(
        event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
      );
      setActiveIndex(index);
    },
    [],
  );

  const goToNameInput = useCallback(() => {
    setShowNameInput(true);
  }, []);

  const handleNameSubmit = useCallback(
    async (name: string) => {
      try {
        await saveUser({
          name: name.trim(),
          createdAt: new Date().toISOString(),
        });
        await setOnboarded(true);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } catch (error) {
        console.error('Failed to complete onboarding:', error);
      }
    },
    [navigation],
  );

  // ── Render slide ───────────────────────────────────────────────────────────

  const renderSlide = useCallback(
    ({ item, index }: { item: SlideData; index: number }) => {
      const isLast = index === slides.length - 1;
      return (
        <View style={slideStyles.container}>
          {/* Illustration area */}
          <View style={slideStyles.illustration}>
            <View style={slideStyles.iconCircle}>
              <Text style={slideStyles.emoji}>{item.emoji}</Text>
            </View>
          </View>

          {/* Text content */}
          <View style={slideStyles.textSection}>
            <Text style={slideStyles.title}>{item.title}</Text>
            <Text style={slideStyles.subtitle}>{item.subtitle}</Text>
          </View>

          {/* Dot indicators */}
          <DotIndicators total={slides.length} activeIndex={activeIndex} />

          {/* Get Started button (slide 3 only) */}
          {isLast && (
            <TouchableOpacity
              style={slideStyles.getStartedButton}
              onPress={goToNameInput}
              activeOpacity={0.8}
            >
              <Text style={slideStyles.getStartedText}>Get Started</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    },
    [activeIndex, goToNameInput],
  );

  // ── Name input with captured state ─────────────────────────────────────────

  if (showNameInput) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <NameInputWithSubmit onSubmit={handleNameSubmit} />
      </SafeAreaView>
    );
  }

  // ── Carousel ───────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Skip button */}
      <View style={styles.skipContainer}>
        <TouchableOpacity onPress={goToNameInput} activeOpacity={0.6}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
    </SafeAreaView>
  );
}

// ── Wrapper for name input that bridges the callback ──────────────────────────

function NameInputWithSubmit({
  onSubmit,
}: {
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState('');

  const handlePress = useCallback(() => {
    if (name.trim()) {
      onSubmit(name.trim());
    }
  }, [name, onSubmit]);

  return (
    <View style={nameWrapperStyles.container}>
      <View style={nameWrapperStyles.content}>
        <Text style={nameWrapperStyles.title}>What's your name?</Text>
        <Text style={nameWrapperStyles.subtitle}>
          We'll personalize your experience
        </Text>
        <TextInput
          style={nameWrapperStyles.input}
          placeholder="Your name"
          placeholderTextColor={Colors.softViolet}
          value={name}
          onChangeText={setName}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={handlePress}
        />
      </View>
      <TouchableOpacity
        style={[
          nameWrapperStyles.button,
          !name.trim() && nameWrapperStyles.buttonDisabled,
        ]}
        onPress={handlePress}
        disabled={!name.trim()}
        activeOpacity={0.8}
      >
        <Text style={nameWrapperStyles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const nameWrapperStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#26215C',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#7F77DD',
    textAlign: 'center',
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 48,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#AFA9EC',
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.darkText,
  },
  button: {
    width: '100%',
    height: 52,
    backgroundColor: '#4F3FD4',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
  },
});

// ── Slide styles ──────────────────────────────────────────────────────────────

const slideStyles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 40,
  },
  illustration: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#EEEDFE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4F3FD4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  emoji: {
    fontSize: 56,
  },
  textSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#26215C',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#7F77DD',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 12,
  },
  getStartedButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#4F3FD4',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  getStartedText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
  },
});

// ── Shared styles ─────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EEEDFE',
  },
  skipContainer: {
    alignItems: 'flex-end',
    paddingRight: 24,
    paddingTop: 8,
  },
  skipText: {
    fontSize: 14,
    color: '#7F77DD',
    fontWeight: '500',
  },
});
