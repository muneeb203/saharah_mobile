export interface Lawyer {
  id: string;
  user_id: string;
  full_name: string;
  specialization: string;
  city: string;
  experience_years: number;
  bio: string;
  phone: string;
  photo_url: string | null;
  status: "active" | "inactive" | "pending";
  created_at?: string;
}

export interface ServiceRequest {
  id: string;
  lawyer_id: string;
  user_id: string;
  issue_description: string;
  phone: string;
  email: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  created_at: string;
}

export interface Conversation {
  id: string;
  lawyer_id: string;
  client_id: string;
  client_name: string;
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
  lawyer?: Lawyer;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  created_at: string;
}

export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
}

export interface OnboardingSlide {
  id: string;
  title: string;
  titleUrdu: string;
  description: string;
  descriptionUrdu: string;
  icon: string;
  backgroundColor: string;
}
