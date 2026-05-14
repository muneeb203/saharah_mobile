import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { sendChatMessage } from "@/lib/api";
import ChatBubble from "@/components/ChatBubble";
import { ChatMessage } from "@/types";
import Colors from "@/constants/colors";

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const SESSION_ID = generateId();

const QUICK_QUESTIONS = [
  "What are my rights as a woman in Pakistan?",
  "How do I file for divorce?",
  "What is the law on domestic violence?",
  "How is child custody determined?",
];

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Assalamu Alaikum! I'm the Saharah AI Legal Assistant. I can help you understand your legal rights in Pakistan.\n\nآپ مجھ سے اردو یا انگریزی میں سوال پوچھ سکتی ہیں۔\n\nWhat legal question can I help you with today?",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      const userMsg: ChatMessage = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputText("");
      setIsLoading(true);
      scrollToBottom();

      try {
        const response = await sendChatMessage(trimmed, SESSION_ID);

        const assistantMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: response.response || "I apologize, I could not process your request. Please try again.",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        scrollToBottom();
      } catch (error: any) {
        const errorMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please check your internet connection and try again.\n\n(Error: " +
            (error.message || "Unknown error") +
            ")",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
        scrollToBottom();
      }
    },
    [isLoading, scrollToBottom]
  );

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <ChatBubble
      content={item.content}
      isUser={item.role === "user"}
      timestamp={item.timestamp}
    />
  );

  const renderTypingIndicator = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.typingContainer}>
        <View style={styles.typingBubble}>
          <ActivityIndicator size="small" color={Colors.primary[700]} />
          <Text style={styles.typingText}>AI is thinking...</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Info Bar */}
        <View style={styles.infoBar}>
          <View style={styles.statusDot} />
          <Text style={styles.infoText}>
            AI Legal Assistant • Available 24/7
          </Text>
          <Text style={styles.infoUrdu}>قانونی مدد کے لیے دستیاب</Text>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={renderTypingIndicator}
          onContentSizeChange={scrollToBottom}
        />

        {/* Quick Questions */}
        {messages.length === 1 && (
          <View style={styles.quickQuestions}>
            <Text style={styles.quickTitle}>Quick Questions:</Text>
            <FlatList
              data={QUICK_QUESTIONS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.quickChip}
                  onPress={() => sendMessage(item)}
                >
                  <Text style={styles.quickChipText}>{item}</Text>
                </Pressable>
              )}
              contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
            />
          </View>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask a legal question..."
            placeholderTextColor={Colors.text.muted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={!isLoading}
          />
          <Pressable
            style={[
              styles.sendBtn,
              (!inputText.trim() || isLoading) && styles.sendBtnDisabled,
            ]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons name="send" size={18} color={Colors.white} />
          </Pressable>
        </View>

        <Text style={styles.disclaimer}>
          For urgent matters, consult a qualified lawyer. This is AI guidance only.
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  infoBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary[50],
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.green[500],
  },
  infoText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary[700],
    flex: 1,
  },
  infoUrdu: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  messagesList: {
    paddingVertical: 12,
    paddingBottom: 8,
  },
  typingContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "flex-start",
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typingText: {
    fontSize: 13,
    color: Colors.text.secondary,
    fontStyle: "italic",
  },
  quickQuestions: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  quickTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.secondary,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  quickChip: {
    backgroundColor: Colors.primary[100],
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.primary[200],
  },
  quickChipText: {
    fontSize: 12,
    color: Colors.primary[700],
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: Colors.primary[50],
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text.primary,
    borderWidth: 1.5,
    borderColor: Colors.primary[200],
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary[700],
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary[700],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendBtnDisabled: {
    backgroundColor: Colors.gray[300],
    shadowColor: "transparent",
    elevation: 0,
  },
  disclaimer: {
    textAlign: "center",
    fontSize: 10,
    color: Colors.text.muted,
    paddingHorizontal: 20,
    paddingBottom: 8,
    backgroundColor: Colors.white,
  },
});
