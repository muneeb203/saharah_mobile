import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import {
  useEmergencyContacts,
  useAddEmergencyContact,
  useDeleteEmergencyContact,
  useSendEmergencyAlert,
} from "@/hooks/useEmergency";
import { EmergencyContact } from "@/types";
import Colors from "@/constants/colors";

const RELATIONSHIPS = ["Family", "Friend", "Spouse", "Parent", "Sibling", "Colleague", "Other"];

export default function EmergencyScreen() {
  const { user, session } = useAuth();
  const { data: contacts = [], isLoading } = useEmergencyContacts(user?.id);
  const { mutateAsync: addContact, isPending: isAdding } = useAddEmergencyContact();
  const { mutateAsync: deleteContact } = useDeleteEmergencyContact();
  const { sendAlert, isSending } = useSendEmergencyAlert();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    phone: "",
    relationship: "Family",
  });

  const handleAddContact = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add emergency contacts.");
      return;
    }
    if (!newContact.name.trim()) {
      Alert.alert("Required", "Please enter a name.");
      return;
    }
    if (!newContact.phone.trim()) {
      Alert.alert("Required", "Please enter a phone number.");
      return;
    }

    try {
      await addContact({
        user_id: user.id,
        name: newContact.name.trim(),
        phone: newContact.phone.trim(),
        relationship: newContact.relationship,
      });
      setShowAddModal(false);
      setNewContact({ name: "", phone: "", relationship: "Family" });
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to add contact.");
    }
  };

  const handleDelete = (contact: EmergencyContact) => {
    Alert.alert(
      "Remove Contact",
      `Remove ${contact.name} from emergency contacts?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteContact({ id: contact.id, userId: user!.id });
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to remove contact.");
            }
          },
        },
      ]
    );
  };

  const handleSendAlert = () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to send emergency alerts.");
      return;
    }
    const accessToken = session?.access_token;
    if (!accessToken) return;

    const senderName = user.email?.split("@")[0] || "Saharah User";
    sendAlert(contacts, senderName, accessToken);
  };

  const renderContact = ({ item }: { item: EmergencyContact }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactIcon}>
        <Text style={styles.contactIconText}>
          {item.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactPhone}>{item.phone}</Text>
        <View style={styles.contactBadge}>
          <Text style={styles.contactBadgeText}>{item.relationship}</Text>
        </View>
      </View>
      <Pressable
        style={styles.deleteBtn}
        onPress={() => handleDelete(item)}
      >
        <Ionicons name="trash-outline" size={18} color={Colors.red[500]} />
      </Pressable>
    </View>
  );

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.center}>
          <Ionicons name="lock-closed-outline" size={56} color={Colors.text.muted} />
          <Text style={styles.loginTitle}>Login Required</Text>
          <Text style={styles.loginSubtitle}>
            Please login to manage your emergency contacts.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Emergency SOS Button */}
      <View style={styles.sosSection}>
        <Pressable
          style={[styles.sosButton, isSending && styles.sosButtonDisabled]}
          onPress={handleSendAlert}
          disabled={isSending}
        >
          {isSending ? (
            <ActivityIndicator size="large" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="warning" size={36} color={Colors.white} />
              <Text style={styles.sosTitle}>SEND SOS ALERT</Text>
              <Text style={styles.sosSubtitle}>
                Share your location with all contacts
              </Text>
              <Text style={styles.sosSubtitleUrdu}>
                تمام رابطوں کو اپنا مقام بھیجیں
              </Text>
            </>
          )}
        </Pressable>
        <View style={styles.sosInfo}>
          <Ionicons name="information-circle-outline" size={15} color={Colors.text.secondary} />
          <Text style={styles.sosInfoText}>
            This will send your GPS location to all {contacts.length} emergency contact{contacts.length !== 1 ? "s" : ""} via SMS.
          </Text>
        </View>
      </View>

      {/* Contacts Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Emergency Contacts ({contacts.length})
        </Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={18} color={Colors.white} />
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>

      {/* Contacts List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.primary[700]} />
        </View>
      ) : contacts.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={52} color={Colors.text.muted} />
          <Text style={styles.emptyTitle}>No Contacts Yet</Text>
          <Text style={styles.emptySubtitle}>
            Add emergency contacts who will receive your location in case of danger.
          </Text>
          <Text style={styles.emptyUrdu}>
            خطرے کی صورت میں اپنی جگہ موصول کرنے کے لیے رابطے شامل کریں۔
          </Text>
          <Pressable
            style={styles.addFirstBtn}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="person-add" size={16} color={Colors.white} />
            <Text style={styles.addFirstBtnText}>Add First Contact</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id}
          renderItem={renderContact}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Contact Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowAddModal(false)}
          >
            <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Add Emergency Contact</Text>
              <Text style={styles.modalTitleUrdu}>ہنگامی رابطہ شامل کریں</Text>

              <Text style={styles.fieldLabel}>Full Name *</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Contact name"
                placeholderTextColor={Colors.text.muted}
                value={newContact.name}
                onChangeText={(text) => setNewContact({ ...newContact, name: text })}
                autoFocus
              />

              <Text style={styles.fieldLabel}>Phone Number *</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="+92 3XX XXXXXXX"
                placeholderTextColor={Colors.text.muted}
                value={newContact.phone}
                onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
                keyboardType="phone-pad"
              />

              <Text style={styles.fieldLabel}>Relationship</Text>
              <View style={styles.relationshipRow}>
                {RELATIONSHIPS.map((rel) => (
                  <Pressable
                    key={rel}
                    style={[
                      styles.relChip,
                      newContact.relationship === rel && styles.relChipActive,
                    ]}
                    onPress={() => setNewContact({ ...newContact, relationship: rel })}
                  >
                    <Text
                      style={[
                        styles.relChipText,
                        newContact.relationship === rel && styles.relChipTextActive,
                      ]}
                    >
                      {rel}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelBtn}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.submitBtn, isAdding && { opacity: 0.6 }]}
                  onPress={handleAddContact}
                  disabled={isAdding}
                >
                  {isAdding ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.submitBtnText}>Add Contact</Text>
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
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 30,
  },
  loginTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    textAlign: "center",
  },
  loginSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 20,
  },
  sosSection: {
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sosButton: {
    backgroundColor: Colors.emergency,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 6,
    shadowColor: Colors.emergency,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  sosButtonDisabled: {
    backgroundColor: Colors.gray[400],
    shadowColor: "transparent",
    elevation: 0,
  },
  sosTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: Colors.white,
    letterSpacing: 1,
  },
  sosSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
  },
  sosSubtitleUrdu: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  sosInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 2,
  },
  sosInfoText: {
    flex: 1,
    fontSize: 12,
    color: Colors.text.secondary,
    lineHeight: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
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
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  contactIconText: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary[700],
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  contactBadge: {
    backgroundColor: Colors.primary[50],
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  contactBadgeText: {
    fontSize: 11,
    color: Colors.primary[700],
    fontWeight: "600",
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#fef2f2",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyUrdu: {
    fontSize: 13,
    color: Colors.text.muted,
    textAlign: "center",
    lineHeight: 19,
  },
  addFirstBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary[700],
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 8,
  },
  addFirstBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: "700",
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
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.gray[300],
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 3,
  },
  modalTitleUrdu: {
    fontSize: 14,
    color: Colors.text.muted,
    marginBottom: 18,
    textAlign: "right",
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
  relationshipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  relChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
    backgroundColor: Colors.gray[50],
  },
  relChipActive: {
    backgroundColor: Colors.primary[700],
    borderColor: Colors.primary[700],
  },
  relChipText: {
    fontSize: 12,
    color: Colors.text.secondary,
    fontWeight: "500",
  },
  relChipTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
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
