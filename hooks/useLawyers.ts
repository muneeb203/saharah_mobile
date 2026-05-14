import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Lawyer, ServiceRequest } from "@/types";

export function useLawyers(filters?: {
  city?: string;
  specialization?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["lawyers", filters],
    queryFn: async () => {
      let query = supabase
        .from("lawyers")
        .select("*")
        .eq("status", "active")
        .order("experience_years", { ascending: false });

      if (filters?.city) {
        query = query.ilike("city", `%${filters.city}%`);
      }
      if (filters?.specialization) {
        query = query.ilike("specialization", `%${filters.specialization}%`);
      }
      if (filters?.search) {
        query = query.or(
          `full_name.ilike.%${filters.search}%,specialization.ilike.%${filters.search}%,city.ilike.%${filters.search}%`
        );
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Lawyer[];
    },
  });
}

export function useLawyer(id: string) {
  return useQuery({
    queryKey: ["lawyer", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lawyers")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Lawyer;
    },
    enabled: !!id,
  });
}

export function useRequestHelp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: {
      lawyer_id: string;
      user_id: string;
      issue_description: string;
      phone: string;
      email: string;
    }) => {
      const { data, error } = await supabase
        .from("service_requests")
        .insert(request)
        .select()
        .single();
      if (error) throw error;
      return data as ServiceRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
    },
  });
}

export function useLawyerServiceRequests(lawyerId: string) {
  return useQuery({
    queryKey: ["service-requests", lawyerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_requests")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ServiceRequest[];
    },
    enabled: !!lawyerId,
  });
}

export function useUpdateServiceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: ServiceRequest["status"];
    }) => {
      const { data, error } = await supabase
        .from("service_requests")
        .update({ status })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
    },
  });
}

export function useUpdateLawyerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      updates,
    }: {
      userId: string;
      updates: Partial<Lawyer>;
    }) => {
      const { data, error } = await supabase
        .from("lawyers")
        .update(updates)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw error;
      return data as Lawyer;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-profile"] });
    },
  });
}

export function useLawyerConversations(lawyerId: string) {
  return useQuery({
    queryKey: ["lawyer-conversations", lawyerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .order("last_message_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!lawyerId,
  });
}
