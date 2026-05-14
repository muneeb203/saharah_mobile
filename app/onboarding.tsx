import React, { useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Dimensions,
  StyleSheet,
  Animated,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { OnboardingSlide } from "@/types";

const { width, height } = Dimensions.get("window");

const SLIDES: OnboardingSlide[] = [
  {
    id: "1",
    title: "Welcome to Saharah",
    titleUrdu: "ساحرہ میں خوش آمدید",
    description:
      "Your trusted legal support platform designed for women in Pakistan. Safe, confidential, and empowering.",
    descriptionUrdu:
      "پاکستان میں خواتین کے لیے قانونی مدد کا قابل اعتماد پلیٹ فارم۔",
    icon: "shield-checkmark",
    backgroundColor: "#7c3aed",
  },
  {
    id: "2",
    title: "AI Legal Assistant",
    titleUrdu: "AI قانونی معاون",
    description:
      "Get instant answers to your legal questions 24/7. Our AI assistant understands your situation.",
    descriptionUrdu:
      "اپنے قانونی سوالوں کے فوری جوابات حاصل کریں۔ ہمارا AI معاون آپ کی صورتحال سمجھتا ہے۔",
    icon: "chatbubbles",
    backgroundColor: "#6d28d9",
  },
  {
    id: "3",
    title: "Emergency Support",
    titleUrdu: "ہنگامی مدد",
    description:
      "One tap to share your location with trusted contacts. We are here when you need us most.",
    descriptionUrdu:
      "ایک ٹیپ سے قابل اعتماد رابطوں کے ساتھ اپنا مقام شیئر کریں۔",
    icon: "warning",
    backgroundColor: "#5b21b6",
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => handleFinish();

  const handleFinish = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    router.replace("/auth");
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.slideBackground, { backgroundColor: item.backgroundColor }]}>
        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />

        <View style={styles.iconContainer}>
          <View style={styles.iconOuter}>
            <View style={styles.iconInner}>
              <Ionicons
                name={item.icon as any}
                size={56}
                color={Colors.white}
              />
            </View>
          </View>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.titleUrdu}>{item.titleUrdu}</Text>
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.descriptionUrdu}>{item.descriptionUrdu}</Text>
      </View>
    </View>
  );

  const renderDot = (_: any, index: number) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const dotWidth = scrollX.interpolate({
      inputRange,
      outputRange: [8, 24, 8],
      extrapolate: "clamp",
    });
    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.4, 1, 0.4],
      extrapolate: "clamp",
    });

    return (
      <Animated.View
        key={index}
        style={[styles.dot, { width: dotWidth, opacity }]}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.skipBtn} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        scrollEventThrottle={16}
      />

      <View style={styles.footer}>
        <View style={styles.dotsContainer}>
          {SLIDES.map(renderDot)}
        </View>

        <Pressable
          style={[
            styles.nextBtn,
            currentIndex === SLIDES.length - 1 && styles.nextBtnFinal,
          ]}
          onPress={handleNext}
        >
          <Text style={styles.nextBtnText}>
            {currentIndex === SLIDES.length - 1 ? "Get Started" : "Next"}
          </Text>
          <Ionicons
            name={
              currentIndex === SLIDES.length - 1
                ? "arrow-forward-circle"
                : "chevron-forward"
            }
            size={20}
            color={Colors.white}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  skipBtn: {
    position: "absolute",
    top: 52,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
  },
  skipText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  slide: {
    flex: 1,
  },
  slideBackground: {
    height: height * 0.55,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  circle1: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.05)",
    top: -80,
    right: -80,
  },
  circle2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.07)",
    bottom: -60,
    left: -40,
  },
  circle3: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.1)",
    top: 40,
    left: 20,
  },
  iconContainer: {
    marginBottom: 28,
  },
  iconOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.white,
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  titleUrdu: {
    fontSize: 18,
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
    fontWeight: "600",
  },
  textContainer: {
    flex: 1,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 12,
  },
  descriptionUrdu: {
    fontSize: 14,
    color: Colors.text.muted,
    textAlign: "center",
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary[700],
  },
  nextBtn: {
    backgroundColor: Colors.primary[700],
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: Colors.primary[700],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  nextBtnFinal: {
    backgroundColor: Colors.primary[800],
  },
  nextBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});
