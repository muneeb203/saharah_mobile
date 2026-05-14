import React from "react";
import { Tabs } from "expo-router";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import EmergencyFAB from "@/components/EmergencyFAB";
import Colors from "@/constants/colors";

function TabIcon({
  name,
  color,
  focused,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  focused: boolean;
}) {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      <Ionicons name={name} size={22} color={color} />
    </View>
  );
}

export default function TabsLayout() {
  const { isLawyer } = useAuth();

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.primary[700],
          tabBarInactiveTintColor: Colors.text.muted,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
          headerStyle: { backgroundColor: Colors.primary[700] },
          headerTintColor: Colors.white,
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            headerTitle: "Saharah",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={focused ? "home" : "home-outline"} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="chat"
          options={{
            title: "AI Chat",
            headerTitle: "AI Legal Assistant",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={focused ? "chatbubbles" : "chatbubbles-outline"} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="lawyers"
          options={{
            title: "Lawyers",
            headerTitle: "Find a Lawyer",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={focused ? "people" : "people-outline"} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="emergency"
          options={{
            title: "Emergency",
            headerTitle: "Emergency Contacts",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={focused ? "warning" : "warning-outline"} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: isLawyer ? "Portal" : "Profile",
            headerTitle: isLawyer ? "Lawyer Portal" : "My Profile",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name={
                  isLawyer
                    ? focused
                      ? "briefcase"
                      : "briefcase-outline"
                    : focused
                    ? "person"
                    : "person-outline"
                }
                color={color}
                focused={focused}
              />
            ),
          }}
        />
      </Tabs>
      <EmergencyFAB />
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: 80,
    paddingBottom: 16,
    paddingTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  tabIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconFocused: {
    backgroundColor: Colors.primary[100],
  },
});
