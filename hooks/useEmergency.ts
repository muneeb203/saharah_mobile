import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as Location from "expo-location";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { EmergencyContact } from "@/types";
import { sendEmergencyLocation } from "@/lib/api";

export function useEmergencyContacts(userId: string | undefined) {
  return useQuery({
    queryKey: ["emergency-contacts", userId],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from("emergency_contacts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as EmergencyContact[];
    },
    enabled: !!userId,
  });
}

export function useAddEmergencyContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contact: {
      user_id: string;
      name: string;
      phone: string;
      relationship: string;
    }) => {
      const { data, error } = await supabase
        .from("emergency_contacts")
        .insert(contact)
        .select()
        .single();

      if (error) throw error;
      return data as EmergencyContact;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["emergency-contacts", variables.user_id],
      });
    },
  });
}

export function useDeleteEmergencyContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      userId,
    }: {
      id: string;
      userId: string;
    }) => {
      const { error } = await supabase
        .from("emergency_contacts")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (error) throw error;
      return id;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["emergency-contacts", variables.userId],
      });
    },
  });
}

export function useSendEmergencyAlert() {
  const [isSending, setIsSending] = useState(false);

  const sendAlert = async (
    contacts: EmergencyContact[],
    senderName: string,
    accessToken: string
  ) => {
    if (contacts.length === 0) {
      Alert.alert(
        "No Contacts",
        "Please add emergency contacts first.",
        [{ text: "OK" }]
      );
      return;
    }

    setIsSending(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to send your location.",
          [{ text: "OK" }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;

      const promises = contacts.map((contact) =>
        sendEmergencyLocation(
          contact.phone,
          location.coords.latitude,
          location.coords.longitude,
          contact.name,
          senderName,
          supabaseUrl,
          accessToken
        )
      );

      await Promise.allSettled(promises);

      Alert.alert(
        "Alert Sent",
        `Your location has been shared with ${contacts.length} emergency contact${contacts.length > 1 ? "s" : ""}.`,
        [{ text: "OK" }]
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Failed to send emergency alert.",
        [{ text: "OK" }]
      );
    } finally {
      setIsSending(false);
    }
  };

  return { sendAlert, isSending };
}
