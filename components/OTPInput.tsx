import React, { useRef, useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import Colors from "@/constants/colors";

interface OTPInputProps {
  length?: number;
  onComplete: (code: string) => void;
  disabled?: boolean;
}

export default function OTPInput({
  length = 6,
  onComplete,
  disabled = false,
}: OTPInputProps) {
  const [values, setValues] = useState<string[]>(Array(length).fill(""));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChange = (text: string, index: number) => {
    // Only allow single digit
    const digit = text.replace(/[^0-9]/g, "").slice(-1);

    const newValues = [...values];
    newValues[index] = digit;
    setValues(newValues);

    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    const code = newValues.join("");
    if (code.length === length && !newValues.includes("")) {
      onComplete(code);
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace") {
      const newValues = [...values];
      if (newValues[index]) {
        newValues[index] = "";
        setValues(newValues);
      } else if (index > 0) {
        newValues[index - 1] = "";
        setValues(newValues);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (text: string, index: number) => {
    const digits = text.replace(/[^0-9]/g, "").slice(0, length);
    if (digits.length > 1) {
      const newValues = Array(length).fill("");
      digits.split("").forEach((d, i) => {
        if (i < length) newValues[i] = d;
      });
      setValues(newValues);

      const lastFilledIndex = Math.min(digits.length - 1, length - 1);
      inputRefs.current[lastFilledIndex]?.focus();

      if (digits.length === length) {
        onComplete(digits);
      }
    }
  };

  return (
    <View style={styles.container}>
      {Array(length)
        .fill(0)
        .map((_, index) => (
          <Pressable
            key={index}
            onPress={() => inputRefs.current[index]?.focus()}
          >
            <TextInput
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              style={[
                styles.input,
                values[index] ? styles.inputFilled : styles.inputEmpty,
                disabled && styles.inputDisabled,
              ]}
              value={values[index]}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, index)
              }
              onPaste={(e: any) =>
                handlePaste(e.nativeEvent?.text || "", index)
              }
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
              editable={!disabled}
              textContentType="oneTimeCode"
              autoComplete={index === 0 ? "one-time-code" : "off"}
            />
          </Pressable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  input: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primary[700],
  },
  inputEmpty: {
    borderColor: Colors.primary[200],
    backgroundColor: Colors.primary[50],
  },
  inputFilled: {
    borderColor: Colors.primary[700],
    backgroundColor: Colors.primary[100],
  },
  inputDisabled: {
    opacity: 0.5,
  },
});
