import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

export default function Index() {
  const { session, isLoading } = useAuth();
  const [hasSeenOnboarding, setHasSeenOnboarding] = React.useState<
    boolean | null
  >(null);

  useEffect(() => {
    AsyncStorage.getItem("hasSeenOnboarding").then((val) => {
      setHasSeenOnboarding(val === "true");
    });
  }, []);

  if (isLoading || hasSeenOnboarding === null) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: Colors.primary[700],
        }}
      >
        <ActivityIndicator size="large" color={Colors.white} />
      </View>
    );
  }

  if (!hasSeenOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  return <Redirect href="/(tabs)" />;
}
