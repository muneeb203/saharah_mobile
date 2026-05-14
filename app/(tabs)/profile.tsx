import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import {
  useLawyerServiceRequests,
  useUpdateServiceRequest,
  useUpdateLawyerProfile,
  useLawyerConversations,
} from "@/hooks/useLawyers";
import { useClientConversations } from "@/hooks/useMessages";
import Colors from "@/constants/colors";
import { ServiceRequest } from "@/types";

// Client Profile View
function ClientProfile() {
  const { user, signOut } = useAuth();
  const { data: conversations = [] } = useClientConversations(user?.id || "");

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
            router.replace("/auth");
          } catch (err: any) {
            Alert.alert("Error", err.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {user?.email?.charAt(0)?.toUpperCase() || "U"}
          </Text>
        </View>
        <Text style={styles.profileEmail}>{user?.email}</Text>
        <View style={styles.clientBadge}>
          <Ionicons name="person" size={12} color={Colors.primary[700]} />
          <Text style={styles.clientBadgeText}>Client Account</Text>
        </View>
      </View>

      {/* My Conversations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          My Conversations ({conversations.length})
        </Text>
        {conversations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="chatbubbles-outline" size={32} color={Colors.text.muted} />
            <Text style={styles.emptyText}>No conversations yet</Text>
            <Text style={styles.emptySubtext}>
              Browse lawyers to start a conversation
            </Text>
          </View>
        ) : (
          conversations.map((conv) => (
            <Pressable
              key={conv.id}
              style={styles.conversationCard}
              onPress={() =>
                router.push({
                  pathname: "/lawyer-chat",
                  params: {
                    conversationId: conv.id,
                    lawyerName: conv.lawyer?.full_name || "Lawyer",
                    lawyerId: conv.lawyer_id,
                  },
                })
              }
            >
              <View style={styles.convAvatar}>
                <Text style={styles.convAvatarText}>
                  {conv.lawyer?.full_name?.charAt(0)?.toUpperCase() || "L"}
                </Text>
              </View>
              <View style={styles.convInfo}>
                <Text style={styles.convName}>
                  {conv.lawyer?.full_name || "Lawyer"}
                </Text>
                <Text style={styles.convLastMsg} numberOfLines={1}>
                  {conv.last_message || "No messages yet"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
            </Pressable>
          ))
        )}
      </View>

      {/* Quick Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Pressable
          style={styles.quickLink}
          onPress={() => router.push("/(tabs)/lawyers")}
        >
          <Ionicons name="people-outline" size={20} color={Colors.primary[700]} />
          <Text style={styles.quickLinkText}>Find a Lawyer</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
        </Pressable>
        <Pressable
          style={styles.quickLink}
          onPress={() => router.push("/(tabs)/chat")}
        >
          <Ionicons name="chatbubbles-outline" size={20} color={Colors.primary[700]} />
          <Text style={styles.quickLinkText}>AI Legal Chat</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
        </Pressable>
        <Pressable
          style={styles.quickLink}
          onPress={() => router.push("/(tabs)/emergency")}
        >
          <Ionicons name="warning-outline" size={20} color={Colors.emergency} />
          <Text style={[styles.quickLinkText, { color: Colors.emergency }]}>
            Emergency Contacts
          </Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
        </Pressable>
      </View>

      <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={18} color={Colors.red[500]} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// Lawyer Portal View
function LawyerPortal() {
  const { user, lawyerProfile, signOut, refreshLawyerProfile } = useAuth();
  const { data: requests = [], isLoading: requestsLoading } =
    useLawyerServiceRequests(lawyerProfile?.id || "");
  const { data: conversations = [] } = useLawyerConversations(
    lawyerProfile?.id || ""
  );
  const { mutateAsync: updateStatus } = useUpdateServiceRequest();
  const { mutateAsync: updateProfile, isPending: isUpdating } =
    useUpdateLawyerProfile();

  const [activeTab, setActiveTab] = useState<"requests" | "messages" | "profile">(
    "requests"
  );
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: lawyerProfile?.full_name || "",
    specialization: lawyerProfile?.specialization || "",
    city: lawyerProfile?.city || "",
    bio: lawyerProfile?.bio || "",
    phone: lawyerProfile?.phone || "",
    experience_years: String(lawyerProfile?.experience_years || ""),
  });

  const handleStatusUpdate = async (
    requestId: string,
    status: ServiceRequest["status"]
  ) => {
    try {
      await updateStatus({ id: requestId, status });
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to update status.");
    }
  };

  const handleProfileSave = async () => {
    if (!user) return;
    try {
      await updateProfile({
        userId: user.id,
        updates: {
          ...profileData,
          experience_years: parseInt(profileData.experience_years) || 0,
        },
      });
      await refreshLawyerProfile();
      setEditMode(false);
      Alert.alert("Success", "Profile updated successfully.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to update profile.");
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/auth");
        },
      },
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted": return Colors.green[500];
      case "rejected": return Colors.red[500];
      case "completed": return Colors.primary[700];
      default: return Colors.gray[500];
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      {/* Lawyer Header */}
      <View style={styles.lawyerHeader}>
        <View style={styles.lawyerAvatarContainer}>
          <View style={styles.lawyerAvatar}>
            <Text style={styles.lawyerAvatarText}>
              {lawyerProfile?.full_name?.charAt(0)?.toUpperCase() || "L"}
            </Text>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.lawyerName}>{lawyerProfile?.full_name}</Text>
          <Text style={styles.lawyerSpec}>{lawyerProfile?.specialization}</Text>
          <View style={styles.lawyerMeta}>
            <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.lawyerMetaText}>{lawyerProfile?.city}</Text>
          </View>
        </View>
        <Pressable onPress={handleSignOut} style={styles.signOutIcon}>
          <Ionicons name="log-out-outline" size={20} color={Colors.white} />
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { id: "requests", label: `Requests (${requests.length})`, icon: "document-text-outline" },
          { id: "messages", label: `Messages (${conversations.length})`, icon: "chatbubbles-outline" },
          { id: "profile", label: "Profile", icon: "person-outline" },
        ].map((tab) => (
          <Pressable
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={14}
              color={activeTab === tab.id ? Colors.primary[700] : Colors.text.muted}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === tab.id && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Service Requests */}
        {activeTab === "requests" && (
          <View style={{ padding: 16 }}>
            {requestsLoading ? (
              <ActivityIndicator color={Colors.primary[700]} />
            ) : requests.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="document-outline" size={40} color={Colors.text.muted} />
                <Text style={styles.emptyText}>No service requests yet</Text>
              </View>
            ) : (
              requests.map((req) => (
                <View key={req.id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(req.status) + "20" },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusColor(req.status) },
                        ]}
                      >
                        {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                      </Text>
                    </View>
                    <Text style={styles.requestDate}>
                      {new Date(req.created_at).toLocaleDateString()}
                    </Text>
                  </View>

                  <Text style={styles.requestIssue}>{req.issue_description}</Text>

                  <View style={styles.requestContact}>
                    <Ionicons name="call-outline" size={13} color={Colors.text.secondary} />
                    <Text style={styles.requestContactText}>{req.phone}</Text>
                    <Ionicons name="mail-outline" size={13} color={Colors.text.secondary} />
                    <Text style={styles.requestContactText}>{req.email}</Text>
                  </View>

                  {req.status === "pending" && (
                    <View style={styles.requestActions}>
                      <Pressable
                        style={styles.acceptBtn}
                        onPress={() => handleStatusUpdate(req.id, "accepted")}
                      >
                        <Ionicons name="checkmark" size={14} color={Colors.white} />
                        <Text style={styles.acceptBtnText}>Accept</Text>
                      </Pressable>
                      <Pressable
                        style={styles.rejectBtn}
                        onPress={() => handleStatusUpdate(req.id, "rejected")}
                      >
                        <Ionicons name="close" size={14} color={Colors.red[500]} />
                        <Text style={styles.rejectBtnText}>Decline</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* Messages / Conversations */}
        {activeTab === "messages" && (
          <View style={{ padding: 16 }}>
            {conversations.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="chatbubbles-outline" size={40} color={Colors.text.muted} />
                <Text style={styles.emptyText}>No conversations yet</Text>
              </View>
            ) : (
              conversations.map((conv: any) => (
                <Pressable
                  key={conv.id}
                  style={styles.conversationCard}
                  onPress={() =>
                    router.push({
                      pathname: "/lawyer-chat",
                      params: {
                        conversationId: conv.id,
                        lawyerName: conv.client_name,
                        lawyerId: lawyerProfile?.id || "",
                      },
                    })
                  }
                >
                  <View style={styles.convAvatar}>
                    <Text style={styles.convAvatarText}>
                      {conv.client_name?.charAt(0)?.toUpperCase() || "C"}
                    </Text>
                  </View>
                  <View style={styles.convInfo}>
                    <Text style={styles.convName}>{conv.client_name}</Text>
                    <Text style={styles.convLastMsg} numberOfLines={1}>
                      {conv.last_message || "No messages yet"}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
                </Pressable>
              ))
            )}
          </View>
        )}

        {/* Profile Edit */}
        {activeTab === "profile" && (
          <View style={{ padding: 16 }}>
            <View style={styles.profileEditHeader}>
              <Text style={styles.profileEditTitle}>My Profile</Text>
              <Pressable
                style={styles.editToggleBtn}
                onPress={() => {
                  if (editMode) {
                    handleProfileSave();
                  } else {
                    setEditMode(true);
                  }
                }}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <>
                    <Ionicons
                      name={editMode ? "save-outline" : "create-outline"}
                      size={15}
                      color={Colors.white}
                    />
                    <Text style={styles.editToggleBtnText}>
                      {editMode ? "Save" : "Edit"}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>

            {[
              { label: "Full Name", key: "full_name", placeholder: "Your full name" },
              { label: "Specialization", key: "specialization", placeholder: "e.g. Family Law" },
              { label: "City", key: "city", placeholder: "e.g. Karachi" },
              { label: "Phone", key: "phone", placeholder: "+92 3XX XXXXXXX", keyboard: "phone-pad" },
              { label: "Years of Experience", key: "experience_years", placeholder: "e.g. 5", keyboard: "number-pad" },
            ].map((field) => (
              <View key={field.key} style={styles.profileField}>
                <Text style={styles.profileFieldLabel}>{field.label}</Text>
                {editMode ? (
                  <TextInput
                    style={styles.profileFieldInput}
                    value={(profileData as any)[field.key]}
                    onChangeText={(text) =>
                      setProfileData({ ...profileData, [field.key]: text })
                    }
                    placeholder={field.placeholder}
                    placeholderTextColor={Colors.text.muted}
                    keyboardType={(field.keyboard as any) || "default"}
                  />
                ) : (
                  <Text style={styles.profileFieldValue}>
                    {(profileData as any)[field.key] || "Not set"}
                  </Text>
                )}
              </View>
            ))}

            <View style={styles.profileField}>
              <Text style={styles.profileFieldLabel}>Bio</Text>
              {editMode ? (
                <TextInput
                  style={[styles.profileFieldInput, styles.profileFieldInputMulti]}
                  value={profileData.bio}
                  onChangeText={(text) => setProfileData({ ...profileData, bio: text })}
                  placeholder="Tell clients about your expertise..."
                  placeholderTextColor={Colors.text.muted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              ) : (
                <Text style={styles.profileFieldValue}>
                  {profileData.bio || "No bio yet"}
                </Text>
              )}
            </View>

            {editMode && (
              <Pressable
                style={styles.cancelEditBtn}
                onPress={() => setEditMode(false)}
              >
                <Text style={styles.cancelEditBtnText}>Cancel Changes</Text>
              </Pressable>
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

export default function ProfileScreen() {
  const { user, isLawyer, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={Colors.primary[700]} />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.notLoggedIn}>
          <Ionicons name="person-circle-outline" size={80} color={Colors.text.muted} />
          <Text style={styles.notLoggedInTitle}>Not Logged In</Text>
          <Text style={styles.notLoggedInSubtitle}>
            Login to access your profile and manage your account.
          </Text>
          <Pressable
            style={styles.loginBtn}
            onPress={() => router.push("/auth")}
          >
            <Ionicons name="log-in-outline" size={18} color={Colors.white} />
            <Text style={styles.loginBtnText}>Login / Register</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isLawyer) {
    return <LawyerPortal />;
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ClientProfile />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  notLoggedIn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 14,
  },
  notLoggedInTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text.primary,
  },
  notLoggedInSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 21,
  },
  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  loginBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  profileHeader: {
    backgroundColor: Colors.primary[700],
    alignItems: "center",
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarLargeText: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.white,
  },
  profileEmail: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: "600",
    marginBottom: 8,
  },
  clientBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },
  clientBadgeText: {
    fontSize: 12,
    color: Colors.primary[700],
    fontWeight: "700",
  },
  section: {
    padding: 16,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text.secondary,
  },
  emptySubtext: {
    fontSize: 12,
    color: Colors.text.muted,
    textAlign: "center",
  },
  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  convAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  convAvatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.primary[700],
  },
  convInfo: {
    flex: 1,
  },
  convName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 2,
  },
  convLastMsg: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  quickLink: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  quickLinkText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.red[500] + "50",
    backgroundColor: "#fef2f2",
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.red[500],
  },
  // Lawyer Portal Styles
  lawyerHeader: {
    backgroundColor: Colors.primary[700],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 14,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  lawyerAvatarContainer: {},
  lawyerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  lawyerAvatarText: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.white,
  },
  lawyerName: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.white,
    marginBottom: 2,
  },
  lawyerSpec: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 3,
  },
  lawyerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  lawyerMetaText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  signOutIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: Colors.primary[700],
  },
  tabText: {
    fontSize: 11,
    fontWeight: "500",
    color: Colors.text.muted,
  },
  tabTextActive: {
    color: Colors.primary[700],
    fontWeight: "700",
  },
  requestCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  requestDate: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  requestIssue: {
    fontSize: 13,
    color: Colors.text.primary,
    lineHeight: 18,
    marginBottom: 10,
  },
  requestContact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 12,
  },
  requestContactText: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  requestActions: {
    flexDirection: "row",
    gap: 10,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.green[500],
    borderRadius: 10,
    paddingVertical: 10,
  },
  acceptBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: "700",
  },
  rejectBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.red[500],
    borderRadius: 10,
    paddingVertical: 10,
  },
  rejectBtnText: {
    color: Colors.red[500],
    fontSize: 13,
    fontWeight: "700",
  },
  profileEditHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  profileEditTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text.primary,
  },
  editToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  editToggleBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: "700",
  },
  profileField: {
    marginBottom: 16,
  },
  profileFieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.secondary,
    marginBottom: 5,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  profileFieldValue: {
    fontSize: 15,
    color: Colors.text.primary,
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileFieldInput: {
    borderWidth: 1.5,
    borderColor: Colors.primary[300],
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.text.primary,
    backgroundColor: Colors.primary[50],
  },
  profileFieldInputMulti: {
    height: 90,
    textAlignVertical: "top",
  },
  cancelEditBtn: {
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: 12,
    marginTop: 6,
  },
  cancelEditBtnText: {
    color: Colors.text.secondary,
    fontSize: 14,
    fontWeight: "600",
  },
});
