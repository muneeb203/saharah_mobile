import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Image,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const FEATURES = [
  {
    icon: "chatbubbles",
    title: "AI Legal Chat",
    titleUrdu: "AI قانونی چیٹ",
    description: "Get instant legal guidance",
    route: "/(tabs)/chat",
    color: Colors.primary[700],
    bg: Colors.primary[50],
  },
  {
    icon: "people",
    title: "Find Lawyers",
    titleUrdu: "وکیل تلاش کریں",
    description: "Browse verified lawyers",
    route: "/(tabs)/lawyers",
    color: "#0891b2",
    bg: "#ecfeff",
  },
  {
    icon: "warning",
    title: "Emergency",
    titleUrdu: "ہنگامی مدد",
    description: "Share your location instantly",
    route: "/(tabs)/emergency",
    color: Colors.emergency,
    bg: "#fef2f2",
  },
  {
    icon: "document-text",
    title: "Legal Resources",
    titleUrdu: "قانونی وسائل",
    description: "Know your rights",
    route: "/(tabs)/chat",
    color: "#059669",
    bg: "#ecfdf5",
  },
];

const TIPS = [
  {
    title: "Know Your Rights",
    content:
      "Every woman in Pakistan has the right to legal aid under the Legal Aid Act.",
    icon: "shield-checkmark-outline",
  },
  {
    title: "Domestic Violence",
    content:
      "The Protection Against Harassment Act protects you at home and the workplace.",
    icon: "home-outline",
  },
  {
    title: "Child Custody",
    content:
      "Courts prioritize the best interest of the child in custody decisions.",
    icon: "people-outline",
  },
];

export default function Home() {
  const { user, isLawyer, lawyerProfile } = useAuth();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const displayName = user
    ? isLawyer
      ? lawyerProfile?.full_name || "Lawyer"
      : user.email?.split("@")[0] || "User"
    : "Guest";

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.heroContent}>
            <View>
              <Text style={styles.greeting}>{greeting()},</Text>
              <Text style={styles.userName}>{displayName}</Text>
              {isLawyer && (
                <View style={styles.lawyerBadge}>
                  <Ionicons name="briefcase" size={12} color={Colors.white} />
                  <Text style={styles.lawyerBadgeText}>Lawyer Account</Text>
                </View>
              )}
            </View>
            <View style={styles.heroIconContainer}>
              <Ionicons name="shield-checkmark" size={36} color={Colors.white} />
            </View>
          </View>

          <Text style={styles.heroText}>
            {user
              ? "How can we help you today?"
              : "Login for full access to legal support"}
          </Text>
          <Text style={styles.heroTextUrdu}>
            {user ? "آج ہم آپ کی کیسے مدد کر سکتے ہیں؟" : "مکمل رسائی کے لیے لاگ ان کریں"}
          </Text>

          {!user && (
            <Pressable
              style={styles.loginBtn}
              onPress={() => router.push("/auth")}
            >
              <Text style={styles.loginBtnText}>Login / Register</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.primary[700]} />
            </Pressable>
          )}
        </View>

        {/* Features Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Services</Text>
          <View style={styles.grid}>
            {FEATURES.map((feature, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.featureCard,
                  { backgroundColor: feature.bg },
                  pressed && styles.featureCardPressed,
                ]}
                onPress={() => router.push(feature.route as any)}
              >
                <View
                  style={[
                    styles.featureIconBg,
                    { backgroundColor: feature.color + "20" },
                  ]}
                >
                  <Ionicons
                    name={feature.icon as any}
                    size={26}
                    color={feature.color}
                  />
                </View>
                <Text style={[styles.featureTitle, { color: feature.color }]}>
                  {feature.title}
                </Text>
                <Text style={styles.featureTitleUrdu}>{feature.titleUrdu}</Text>
                <Text style={styles.featureDesc}>{feature.description}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Legal Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal Tips</Text>
          {TIPS.map((tip, index) => (
            <View key={index} style={styles.tipCard}>
              <View style={styles.tipIcon}>
                <Ionicons
                  name={tip.icon as any}
                  size={20}
                  color={Colors.primary[700]}
                />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipText}>{tip.content}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Emergency Banner */}
        <View style={styles.emergencyBanner}>
          <View style={styles.emergencyContent}>
            <Ionicons name="warning" size={28} color={Colors.white} />
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencyTitle}>In Danger?</Text>
              <Text style={styles.emergencySubtitle}>
                Use the red SOS button to alert your emergency contacts instantly.
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.emergencyBtn}
            onPress={() => router.push("/(tabs)/emergency")}
          >
            <Text style={styles.emergencyBtnText}>Manage Contacts</Text>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  hero: {
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "500",
  },
  userName: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.white,
    marginTop: 2,
  },
  lawyerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  lawyerBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: "600",
  },
  heroIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroText: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    marginBottom: 3,
  },
  heroTextUrdu: {
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
    textAlign: "right",
    marginBottom: 14,
  },
  loginBtn: {
    backgroundColor: Colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginBtnText: {
    color: Colors.primary[700],
    fontSize: 15,
    fontWeight: "700",
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  featureCard: {
    width: "47%",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  featureCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  featureIconBg: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  featureTitleUrdu: {
    fontSize: 11,
    color: Colors.text.muted,
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 11,
    color: Colors.text.secondary,
    lineHeight: 15,
  },
  tipCard: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
    alignItems: "flex-start",
  },
  tipIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 3,
  },
  tipText: {
    fontSize: 12,
    color: Colors.text.secondary,
    lineHeight: 17,
  },
  emergencyBanner: {
    backgroundColor: Colors.emergency,
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 16,
    padding: 18,
    shadowColor: Colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  emergencyContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.white,
    marginBottom: 3,
  },
  emergencySubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    lineHeight: 17,
  },
  emergencyBtn: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  emergencyBtnText: {
    color: Colors.emergency,
    fontSize: 14,
    fontWeight: "700",
  },
});
