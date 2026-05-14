import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Colors from "@/constants/colors";

interface ChatBubbleProps {
  content: string;
  isUser: boolean;
  senderName?: string;
  timestamp?: Date | string;
}

function formatTime(timestamp: Date | string): string {
  const date = typeof timestamp === "string" ? new Date(timestamp) : timestamp;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatBubble({
  content,
  isUser,
  senderName,
  timestamp,
}: ChatBubbleProps) {
  return (
    <View style={[styles.wrapper, isUser ? styles.wrapperRight : styles.wrapperLeft]}>
      {!isUser && senderName && (
        <Text style={styles.senderName}>{senderName}</Text>
      )}
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleOther]}>
        <Text style={[styles.content, isUser ? styles.contentUser : styles.contentOther]}>
          {content}
        </Text>
        {timestamp && (
          <Text style={[styles.time, isUser ? styles.timeUser : styles.timeOther]}>
            {formatTime(timestamp)}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    maxWidth: "78%",
    marginVertical: 3,
    paddingHorizontal: 12,
  },
  wrapperRight: {
    alignSelf: "flex-end",
    alignItems: "flex-end",
  },
  wrapperLeft: {
    alignSelf: "flex-start",
    alignItems: "flex-start",
  },
  senderName: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginBottom: 2,
    marginLeft: 4,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  bubbleUser: {
    backgroundColor: Colors.primary[700],
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  content: {
    fontSize: 15,
    lineHeight: 21,
  },
  contentUser: {
    color: Colors.white,
  },
  contentOther: {
    color: Colors.text.primary,
  },
  time: {
    fontSize: 10,
    marginTop: 4,
  },
  timeUser: {
    color: "rgba(255,255,255,0.65)",
    textAlign: "right",
  },
  timeOther: {
    color: Colors.text.muted,
    textAlign: "left",
  },
});
