import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLawyers, useRequestHelp } from "@/hooks/useLawyers";
import { useCreateConversation } from "@/hooks/useMessages";
import { useAuth } from "@/contexts/AuthContext";
import LawyerCard from "@/components/LawyerCard";
import { Lawyer } from "@/types";
import Colors from "@/constants/colors";

const SPECIALIZATIONS = [
  "All",
  "Family Law",
  "Criminal Law",
  "Property Law",
  "Labor Law",
  "Civil Rights",
  "Divorce",
  "Inheritance",
];

const CITIES = ["All", "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Peshawar", "Quetta"];

export default function LawyersScreen() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSpec, setSelectedSpec] = useState("All");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({
    issue: "",
    phone: "",
    email: user?.email || "",
  });

  const { data: lawyers = [], isLoading, error, refetch } = useLawyers({
    search: debouncedSearch || undefined,
    specialization: selectedSpec !== "All" ? selectedSpec : undefined,
    city: selectedCity !== "All" ? selectedCity : undefined,
  });

  const { mutateAsync: requestHelp, isPending: isRequesting } = useRequestHelp();
  const { mutateAsync: createConversation } = useCreateConversation();

  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
    const timer = setTimeout(() => setDebouncedSearch(text), 400);
    return () => clearTimeout(timer);
  }, []);

  const handleRequestHelp = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to request help from a lawyer.");
      return;
    }
    if (!selectedLawyer) return;
    if (!requestData.issue.trim()) {
      Alert.alert("Required", "Please describe your issue.");
      return;
    }
    if (!requestData.phone.trim()) {
      Alert.alert("Required", "Please provide your phone number.");
      return;
    }

    try {
      await requestHelp({
        lawyer_id: selectedLawyer.id,
        user_id: user.id,
        issue_description: requestData.issue,
        phone: requestData.phone,
        email: requestData.email || user.email || "",
      });

      setShowRequestModal(false);
      setRequestData({ issue: "", phone: "", email: user?.email || "" });
      Alert.alert(
        "Request Sent!",
        `Your request has been sent to ${selectedLawyer.full_name}. They will contact you soon.`
      );
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to send request.");
    }
  };

  const handleStartChat = async (lawyer: Lawyer) => {
    if (!user) {
      Alert.alert("Login Required", "Please login to chat with a lawyer.");
      return;
    }

    try {
      const conversation = await createConversation({
        lawyerId: lawyer.id,
        clientId: user.id,
        clientName: user.email?.split("@")[0] || "Client",
      });

      router.push({
        pathname: "/lawyer-chat",
        params: {
          conversationId: conversation.id,
          lawyerName: lawyer.full_name,
          lawyerId: lawyer.id,
        },
      });
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to start conversation.");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search lawyers..."
            placeholderTextColor={Colors.text.muted}
            value={search}
            onChangeText={handleSearchChange}
          />
          {search.length > 0 && (
            <Pressable onPress={() => { setSearch(""); setDebouncedSearch(""); }}>
              <Ionicons name="close-circle" size={18} color={Colors.text.muted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Specialization Filter */}
      <View style={styles.filterRow}>
        <FlatList
          data={SPECIALIZATIONS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.filterChip,
                selectedSpec === item && styles.filterChipActive,
              ]}
              onPress={() => setSelectedSpec(item)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedSpec === item && styles.filterChipTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* City Filter */}
      <View style={styles.filterRow}>
        <FlatList
          data={CITIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.cityChip,
                selectedCity === item && styles.cityChipActive,
              ]}
              onPress={() => setSelectedCity(item)}
            >
              {selectedCity === item && (
                <Ionicons name="location" size={11} color={Colors.white} />
              )}
              <Text
                style={[
                  styles.cityChipText,
                  selectedCity === item && styles.cityChipTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {isLoading ? "Loading..." : `${lawyers.length} lawyer${lawyers.length !== 1 ? "s" : ""} found`}
        </Text>
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary[700]} />
          <Text style={styles.loadingText}>Finding lawyers...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={48} color={Colors.text.muted} />
          <Text style={styles.errorText}>Failed to load lawyers</Text>
          <Pressable style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </Pressable>
        </View>
      ) : lawyers.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="people-outline" size={48} color={Colors.text.muted} />
          <Text style={styles.emptyText}>No lawyers found</Text>
          <Text style={styles.emptySubtext}>Try adjusting your search filters</Text>
        </View>
      ) : (
        <FlatList
          data={lawyers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <LawyerCard
              lawyer={item}
              onPress={() => {
                setSelectedLawyer(item);
              }}
              onRequestHelp={() => {
                setSelectedLawyer(item);
                setShowRequestModal(true);
              }}
            />
          )}
          contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Lawyer Detail Bottom Sheet Modal */}
      <Modal
        visible={!!selectedLawyer && !showRequestModal}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedLawyer(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedLawyer(null)}
        >
          <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedLawyer && (
                <>
                  <View style={styles.profileHeader}>
                    <View style={styles.profileAvatar}>
                      <Text style={styles.profileAvatarText}>
                        {selectedLawyer.full_name?.charAt(0)?.toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.profileName}>{selectedLawyer.full_name}</Text>
                      <Text style={styles.profileSpec}>{selectedLawyer.specialization}</Text>
                      <View style={styles.profileMeta}>
                        <Ionicons name="location-outline" size={13} color={Colors.text.secondary} />
                        <Text style={styles.profileMetaText}>{selectedLawyer.city}</Text>
                        <Ionicons name="briefcase-outline" size={13} color={Colors.text.secondary} />
                        <Text style={styles.profileMetaText}>{selectedLawyer.experience_years}y</Text>
                      </View>
                    </View>
                  </View>

                  {selectedLawyer.bio && (
                    <View style={styles.bioSection}>
                      <Text style={styles.bioLabel}>About</Text>
                      <Text style={styles.bioText}>{selectedLawyer.bio}</Text>
                    </View>
                  )}

                  {selectedLawyer.phone && (
                    <View style={styles.contactRow}>
                      <Ionicons name="call-outline" size={16} color={Colors.primary[700]} />
                      <Text style={styles.contactText}>{selectedLawyer.phone}</Text>
                    </View>
                  )}

                  <View style={styles.profileActions}>
                    <Pressable
                      style={styles.chatBtn}
                      onPress={() => {
                        setSelectedLawyer(null);
                        handleStartChat(selectedLawyer);
                      }}
                    >
                      <Ionicons name="chatbubble-outline" size={18} color={Colors.primary[700]} />
                      <Text style={styles.chatBtnText}>Send Message</Text>
                    </Pressable>
                    <Pressable
                      style={styles.requestBtn}
                      onPress={() => {
                        setShowRequestModal(true);
                      }}
                    >
                      <Ionicons name="hand-right-outline" size={18} color={Colors.white} />
                      <Text style={styles.requestBtnText}>Request Help</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Request Help Modal */}
      <Modal
        visible={showRequestModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRequestModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowRequestModal(false)}
          >
            <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHandle} />
              <Text style={styles.requestModalTitle}>
                Request Help from {selectedLawyer?.full_name}
              </Text>
              <Text style={styles.requestModalSubtitle}>
                Describe your legal issue and provide your contact details
              </Text>

              <Text style={styles.fieldLabel}>Issue Description *</Text>
              <TextInput
                style={[styles.fieldInput, styles.fieldInputMultiline]}
                placeholder="Describe your legal situation in detail..."
                placeholderTextColor={Colors.text.muted}
                value={requestData.issue}
                onChangeText={(text) => setRequestData({ ...requestData, issue: text })}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              <Text style={styles.fieldLabel}>Phone Number *</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="+92 3XX XXXXXXX"
                placeholderTextColor={Colors.text.muted}
                value={requestData.phone}
                onChangeText={(text) => setRequestData({ ...requestData, phone: text })}
                keyboardType="phone-pad"
              />

              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="your@email.com"
                placeholderTextColor={Colors.text.muted}
                value={requestData.email}
                onChangeText={(text) => setRequestData({ ...requestData, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelBtn}
                  onPress={() => setShowRequestModal(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.submitBtn, isRequesting && { opacity: 0.6 }]}
                  onPress={handleRequestHelp}
                  disabled={isRequesting}
                >
                  {isRequesting ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.submitBtnText}>Send Request</Text>
                  )}
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary[50],
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.primary[200],
  },
  searchInput: {
    flex: 1,
    height: 46,
    fontSize: 15,
    color: Colors.text.primary,
  },
  filterRow: {
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.gray[100],
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  filterChipActive: {
    backgroundColor: Colors.primary[700],
    borderColor: Colors.primary[700],
  },
  filterChipText: {
    fontSize: 12,
    color: Colors.text.secondary,
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: Colors.white,
    fontWeight: "600",
  },
  cityChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.gray[50],
    borderWidth: 1,
    borderColor: Colors.gray[200],
    gap: 4,
  },
  cityChipActive: {
    backgroundColor: Colors.primary[600],
    borderColor: Colors.primary[600],
  },
  cityChipText: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  cityChipTextActive: {
    color: Colors.white,
    fontWeight: "600",
  },
  resultsRow: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 13,
    color: Colors.text.secondary,
    fontWeight: "500",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginTop: 8,
  },
  errorText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  retryBtn: {
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryBtnText: {
    color: Colors.white,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.muted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "85%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.gray[300],
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  profileHeader: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 18,
  },
  profileAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  profileAvatarText: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.primary[700],
  },
  profileName: {
    fontSize: 19,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 3,
  },
  profileSpec: {
    fontSize: 13,
    color: Colors.primary[700],
    fontWeight: "600",
    marginBottom: 6,
  },
  profileMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  profileMetaText: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  bioSection: {
    marginBottom: 14,
  },
  bioLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 4,
  },
  bioText: {
    fontSize: 13,
    color: Colors.text.secondary,
    lineHeight: 19,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  contactText: {
    fontSize: 14,
    color: Colors.primary[700],
    fontWeight: "600",
  },
  profileActions: {
    flexDirection: "row",
    gap: 12,
  },
  chatBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.primary[700],
    borderRadius: 12,
    paddingVertical: 13,
  },
  chatBtnText: {
    color: Colors.primary[700],
    fontSize: 14,
    fontWeight: "700",
  },
  requestBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary[700],
    borderRadius: 12,
    paddingVertical: 13,
  },
  requestBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  requestModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 4,
  },
  requestModalSubtitle: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginBottom: 18,
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 6,
  },
  fieldInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.text.primary,
    backgroundColor: Colors.primary[50],
    marginBottom: 14,
  },
  fieldInputMultiline: {
    height: 100,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  cancelBtnText: {
    color: Colors.text.secondary,
    fontSize: 14,
    fontWeight: "600",
  },
  submitBtn: {
    flex: 1,
    backgroundColor: Colors.primary[700],
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  submitBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
});
