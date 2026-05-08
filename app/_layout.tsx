import { router, Slot, useSegments } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { auth } from "../firebase";

export default function RootLayout() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const segments = useSegments();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (user === undefined) return; 

    const inAuthGroup    = segments[0] === "(auth)";
    const inProtected    = segments[0] === "(protected)";

    if (!user) {
  
      if (!inAuthGroup) {
        router.replace("/(auth)/login");
      }
    } else {
    
      if (inAuthGroup || (!inProtected)) {
        router.replace("/(protected)/dashboard");
      }
    }
  }, [user, segments]);

  if (user === undefined) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#a18cd1" />
      </View>
    );
  }

  return <Slot />;
}