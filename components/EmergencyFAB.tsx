import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { useEmergencyContacts, useSendEmergencyAlert } from "@/hooks/useEmergency";
import Colors from "@/constants/colors";

export default function EmergencyFAB() {
  const { user, session } = useAuth();
  const { data: contacts = [] } = useEmergencyContacts(user?.id);
  const { sendAlert, isSending } = useSendEmergencyAlert();
  const [isExpanded, setIsExpanded] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    if (!user) {
      Alert.alert(
        "Login Required",
        "Please log in to use the emergency feature.",
        [{ text: "OK" }]
      );
      return;
    }

    if (contacts.length === 0) {
      Alert.alert(
        "No Emergency Contacts",
        "You haven't added any emergency contacts yet. Go to the Emergency tab to add contacts.",
        [{ text: "OK" }]
      );
      return;
    }

    Alert.alert(
      "Send Emergency Alert",
      `Send your location to ${contacts.length} emergency contact${contacts.length > 1 ? "s" : ""}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send Now",
          style: "destructive",
          onPress: () => {
            const accessToken = session?.access_token;
            if (accessToken) {
              const senderName = user.email?.split("@")[0] || "Saharah User";
              sendAlert(contacts, senderName, accessToken);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.pulseRing,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          style={[styles.fab, isSending && styles.fabSending]}
          onPress={handlePress}
          disabled={isSending}
        >
          {isSending ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="warning" size={20} color={Colors.white} />
              <Text style={styles.fabText}>SOS</Text>
            </>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 90,
    right: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  pulseRing: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.emergency,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: "column",
    gap: 0,
  },
  fabSending: {
    backgroundColor: Colors.gray[400],
  },
  fabText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
