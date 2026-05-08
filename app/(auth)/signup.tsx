import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, } from "react-native";
import db, { auth } from "../../firebase";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signup = async () => {
    setError("");

    if (!username.trim() || !email.trim() || !password.trim() || !confirm.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await setDoc(doc(db, "users", credential.user.uid), {
        uid:       credential.user.uid,
        username:  username.trim(),
        email:     credential.user.email,
        createdAt: serverTimestamp(),
      });

    } catch (err: any) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#1a0533", "#3b0764", "#6b21a8"]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.screen}
    >
      {}
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {}
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>🐾</Text>
            </View>
            <Text style={styles.appName}>PetCare Journal</Text>
            <Text style={styles.tagline}>Create your free account</Text>
          </View>

          {}
          <BlurView intensity={25} tint="light" style={styles.card}>

            <Text style={styles.cardTitle}>Join us today</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorIcon}>⚠</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
            {}
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                placeholder="Username"
                placeholderTextColor="rgba(255,255,255,0.4)"
                style={styles.inputLayer}
                onChangeText={(v) => { setUsername(v); setError(""); }}
                value={username}
                autoCapitalize="words"
                autoComplete="name"
              />
            </View>
            {}
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                placeholder="Email address"
                placeholderTextColor="rgba(255,255,255,0.4)"
                style={styles.inputLayer}
                onChangeText={(v) => { setEmail(v); setError(""); }}
                value={email}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>
            {}
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                placeholder="Password (min. 6 chars)"
                placeholderTextColor="rgba(255,255,255,0.4)"
                secureTextEntry
                style={styles.inputLayer}
                onChangeText={(v) => { setPassword(v); setError(""); }}
                value={password}
                autoComplete="new-password"
              />
            </View>
            {}
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>🔑</Text>
              <TextInput
                placeholder="Confirm password"
                placeholderTextColor="rgba(255,255,255,0.4)"
                secureTextEntry
                style={styles.inputLayer}
                onChangeText={(v) => { setConfirm(v); setError(""); }}
                value={confirm}
                autoComplete="new-password"
              />
            </View>
            {}
            <TouchableOpacity
              style={[styles.btn, loading && { opacity: 0.6 }]}
              onPress={signup}
              disabled={loading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={["#e879f9", "#a855f7", "#7c3aed"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnInner}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.btnText}>Create Account  →</Text>
                }
              </LinearGradient>
            </TouchableOpacity>
            {}
            <View style={styles.divider}>
              <View style={styles.divLine} />
              <Text style={styles.divText}>or</Text>
              <View style={styles.divLine} />
            </View>
            {}
            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={() => router.push("/login")}
              activeOpacity={0.8}
            >
              <Text style={styles.outlineBtnText}>Already have an account? Login</Text>
            </TouchableOpacity>

          </BlurView>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
function friendlyError(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":  return "An account with this email already exists.";
    case "auth/invalid-email":         return "Invalid email address.";
    case "auth/weak-password":         return "Password must be at least 6 characters.";
    case "auth/network-request-failed":return "Network error. Check your connection.";
    default:                           return "Something went wrong. Please try again.";
  }
}
const styles = StyleSheet.create({
  screen: { flex: 1 },

  blobTop: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(168,85,247,0.25)",
    top: -80,
    right: -80,
  },
  blobBottom: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(232,121,249,0.15)",
    bottom: -60,
    left: -60,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
  },
  logoEmoji: { fontSize: 34 },
  appName: {
    fontSize: 26,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    marginTop: 4,
  },
  card: {
    borderRadius: 28,
    padding: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(239,68,68,0.2)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.4)",
  },
  errorIcon: { fontSize: 14 },
  errorText: { color: "#fca5a5", fontSize: 13, fontWeight: "600", flex: 1 },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  inputIcon: { fontSize: 16, marginRight: 10 },
  inputLayer: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#fff",
  },

  btn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 6,
    shadowColor: "#a855f7",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  btnInner: {
    paddingVertical: 15,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.5,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
    gap: 10,
  },
  divLine: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.15)" },
  divText: { color: "rgba(255,255,255,0.4)", fontSize: 13 },

  outlineBtn: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  outlineBtnText: {
    color: "rgba(255,255,255,0.85)",
    fontWeight: "700",
    fontSize: 15,
  },
});