import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import OTPInput from "@/components/OTPInput";
import Colors from "@/constants/colors";

type Step = "email" | "otp";

export default function Auth() {
  const { signInWithOtp, verifyOtp } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const startResendTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = async () => {
    if (!isValidEmail) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      await signInWithOtp(email);
      setStep("otp");
      startResendTimer();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (code: string) => {
    setIsLoading(true);
    try {
      await verifyOtp(email, code);
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert("Invalid OTP", error.message || "The code you entered is incorrect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setIsLoading(true);
    try {
      await signInWithOtp(email);
      startResendTimer();
      Alert.alert("Sent", "A new OTP has been sent to your email.");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to resend OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="shield-checkmark" size={40} color={Colors.white} />
            </View>
            <Text style={styles.appName}>Saharah</Text>
            <Text style={styles.appNameUrdu}>ساحرہ</Text>
            <Text style={styles.tagline}>Women's Legal Support Platform</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {step === "email" ? (
              <>
                <Text style={styles.cardTitle}>Sign In / Register</Text>
                <Text style={styles.cardSubtitle}>
                  Enter your email to receive a one-time code
                </Text>
                <Text style={styles.cardSubtitleUrdu}>
                  OTP کوڈ حاصل کرنے کے لیے ای میل درج کریں
                </Text>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={Colors.primary[500]}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor={Colors.text.muted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoFocus
                    editable={!isLoading}
                  />
                </View>

                <Pressable
                  style={[
                    styles.primaryBtn,
                    (!isValidEmail || isLoading) && styles.primaryBtnDisabled,
                  ]}
                  onPress={handleSendOTP}
                  disabled={!isValidEmail || isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Colors.white} />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Send OTP</Text>
                      <Ionicons name="send" size={16} color={Colors.white} />
                    </>
                  )}
                </Pressable>

                <View style={styles.infoBox}>
                  <Ionicons
                    name="information-circle-outline"
                    size={16}
                    color={Colors.primary[600]}
                  />
                  <Text style={styles.infoText}>
                    New users are automatically registered. No password needed.
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Pressable
                  style={styles.backBtn}
                  onPress={() => setStep("email")}
                >
                  <Ionicons
                    name="arrow-back"
                    size={18}
                    color={Colors.primary[700]}
                  />
                  <Text style={styles.backBtnText}>Change email</Text>
                </Pressable>

                <Text style={styles.cardTitle}>Check Your Email</Text>
                <Text style={styles.cardSubtitle}>
                  We sent a 6-digit code to
                </Text>
                <Text style={styles.emailHighlight}>{email}</Text>
                <Text style={styles.cardSubtitleUrdu}>
                  6 ہندسوں کا کوڈ درج کریں
                </Text>

                <View style={styles.otpContainer}>
                  <OTPInput
                    length={6}
                    onComplete={handleVerifyOTP}
                    disabled={isLoading}
                  />
                </View>

                {isLoading && (
                  <View style={styles.verifyingRow}>
                    <ActivityIndicator size="small" color={Colors.primary[700]} />
                    <Text style={styles.verifyingText}>Verifying...</Text>
                  </View>
                )}

                <Pressable
                  style={[
                    styles.resendBtn,
                    resendTimer > 0 && styles.resendBtnDisabled,
                  ]}
                  onPress={handleResend}
                  disabled={resendTimer > 0 || isLoading}
                >
                  <Ionicons
                    name="refresh"
                    size={14}
                    color={
                      resendTimer > 0 ? Colors.text.muted : Colors.primary[700]
                    }
                  />
                  <Text
                    style={[
                      styles.resendBtnText,
                      resendTimer > 0 && styles.resendBtnTextDisabled,
                    ]}
                  >
                    {resendTimer > 0
                      ? `Resend in ${resendTimer}s`
                      : "Resend Code"}
                  </Text>
                </Pressable>

                <View style={styles.infoBox}>
                  <Ionicons
                    name="mail-outline"
                    size={16}
                    color={Colors.primary[600]}
                  />
                  <Text style={styles.infoText}>
                    Check your spam folder if you don't see the email.
                  </Text>
                </View>
              </>
            )}
          </View>

          <Text style={styles.footer}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary[700],
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  header: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 32,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  appName: {
    fontSize: 34,
    fontWeight: "800",
    color: Colors.white,
    letterSpacing: -0.5,
  },
  appNameUrdu: {
    fontSize: 20,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "600",
    marginTop: 2,
  },
  tagline: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginTop: 6,
    fontWeight: "500",
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 3,
  },
  cardSubtitleUrdu: {
    fontSize: 13,
    color: Colors.text.muted,
    marginBottom: 22,
    textAlign: "right",
  },
  emailHighlight: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.primary[700],
    marginBottom: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: Colors.primary[50],
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 16,
    color: Colors.text.primary,
  },
  primaryBtn: {
    backgroundColor: Colors.primary[700],
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 16,
    shadowColor: Colors.primary[700],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryBtnDisabled: {
    opacity: 0.5,
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.primary[50],
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: Colors.primary[700],
    lineHeight: 17,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  backBtnText: {
    color: Colors.primary[700],
    fontSize: 14,
    fontWeight: "600",
  },
  otpContainer: {
    marginVertical: 24,
    alignItems: "center",
  },
  verifyingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
  },
  verifyingText: {
    color: Colors.primary[700],
    fontSize: 14,
    fontWeight: "600",
  },
  resendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    marginBottom: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.primary[300],
  },
  resendBtnDisabled: {
    borderColor: Colors.gray[200],
    backgroundColor: Colors.gray[50],
  },
  resendBtnText: {
    color: Colors.primary[700],
    fontSize: 14,
    fontWeight: "600",
  },
  resendBtnTextDisabled: {
    color: Colors.text.muted,
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: "rgba(255,255,255,0.6)",
    marginTop: 20,
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
