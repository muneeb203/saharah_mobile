import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Conversation, Message } from "@/types";

export function useConversation(lawyerId: string, clientId: string) {
  return useQuery({
    queryKey: ["conversation", lawyerId, clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .eq("client_id", clientId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as Conversation | null;
    },
    enabled: !!lawyerId && !!clientId,
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lawyerId,
      clientId,
      clientName,
    }: {
      lawyerId: string;
      clientId: string;
      clientName: string;
    }) => {
      // First check if conversation exists
      const { data: existing } = await supabase
        .from("conversations")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .eq("client_id", clientId)
        .single();

      if (existing) return existing as Conversation;

      const { data, error } = await supabase
        .from("conversations")
        .insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          client_name: clientName,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Conversation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useMessages(conversationId: string | null) {
  const queryClient = useQueryClient();
  const subscriptionRef = useRef<any>(null);

  const query = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Message[];
    },
    enabled: !!conversationId,
  });

  useEffect(() => {
    if (!conversationId) return;

    // Cleanup previous subscription
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    subscriptionRef.current = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          queryClient.setQueryData(
            ["messages", conversationId],
            (old: Message[] = []) => {
              const exists = old.find((m) => m.id === payload.new.id);
              if (exists) return old;
              return [...old, payload.new as Message];
            }
          );
        }
      )
      .subscribe();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [conversationId, queryClient]);

  return query;
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      conversationId,
      senderId,
      senderName,
      content,
    }: {
      conversationId: string;
      senderId: string;
      senderName: string;
      content: string;
    }) => {
      const { data: message, error: msgError } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          sender_name: senderName,
          content,
        })
        .select()
        .single();

      if (msgError) throw msgError;

      // Update conversation last message
      await supabase
        .from("conversations")
        .update({
          last_message: content,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", conversationId);

      return message as Message;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["messages", variables.conversationId],
      });
    },
  });
}

export function useClientConversations(clientId: string) {
  return useQuery({
    queryKey: ["client-conversations", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select(`*, lawyer:lawyers(*)`)
        .eq("client_id", clientId)
        .order("last_message_at", { ascending: false });

      if (error) throw error;
      return data as (Conversation & { lawyer: any })[];
    },
    enabled: !!clientId,
  });
}
