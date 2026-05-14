import React from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Lawyer } from "@/types";
import Colors from "@/constants/colors";

interface LawyerCardProps {
  lawyer: Lawyer;
  onPress: () => void;
  onRequestHelp?: () => void;
}

export default function LawyerCard({
  lawyer,
  onPress,
  onRequestHelp,
}: LawyerCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {lawyer.photo_url ? (
            <Image source={{ uri: lawyer.photo_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {lawyer.full_name?.charAt(0)?.toUpperCase() || "L"}
              </Text>
            </View>
          )}
          <View style={styles.statusDot} />
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {lawyer.full_name}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {lawyer.specialization}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons
                name="location-outline"
                size={13}
                color={Colors.text.secondary}
              />
              <Text style={styles.metaText}>{lawyer.city}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons
                name="briefcase-outline"
                size={13}
                color={Colors.text.secondary}
              />
              <Text style={styles.metaText}>
                {lawyer.experience_years}y exp
              </Text>
            </View>
          </View>
        </View>
      </View>

      {lawyer.bio ? (
        <Text style={styles.bio} numberOfLines={2}>
          {lawyer.bio}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={styles.viewBtn}
          onPress={onPress}
        >
          <Text style={styles.viewBtnText}>View Profile</Text>
        </Pressable>

        {onRequestHelp && (
          <Pressable
            style={styles.helpBtn}
            onPress={onRequestHelp}
          >
            <Ionicons name="hand-right-outline" size={14} color={Colors.white} />
            <Text style={styles.helpBtnText}>Request Help</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: Colors.primary[700],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: Colors.primary[200],
  },
  avatarPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.primary[200],
  },
  avatarInitial: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primary[700],
  },
  statusDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.green[500],
    borderWidth: 2,
    borderColor: Colors.white,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 4,
  },
  badge: {
    backgroundColor: Colors.primary[100],
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 11,
    color: Colors.primary[700],
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  bio: {
    fontSize: 13,
    color: Colors.text.secondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  viewBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.primary[700],
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  viewBtnText: {
    color: Colors.primary[700],
    fontSize: 13,
    fontWeight: "600",
  },
  helpBtn: {
    flex: 1,
    backgroundColor: Colors.primary[700],
    borderRadius: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  helpBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
});
