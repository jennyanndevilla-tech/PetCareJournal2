import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query, where, } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import db, { auth } from "../../firebase";
 
type Item = {
  id: string;
  petName: string;
  task: string;
  time: string;
  day: string;
  checked: boolean;
  deletedAt: number;
};
 
export default function History() {
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
 
    const q = query(
      collection(db, "tasks"),
      where("uid", "==", user.uid),
      where("deletedAt", "!=", null),
      orderBy("deletedAt", "desc")
    );
 
    const unsub = onSnapshot(q, (snapshot) => {
      const items: Item[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Item, "id">),
      }));
      setData(items);
      setLoading(false);
    });
 
    return () => unsub();
  }, []);
 
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient colors={["#a18cd1", "#ff9ae6"]} style={styles.screen}>
        <BlurView intensity={70} style={styles.blurLayer}>
 
          <View style={styles.topLayer}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.topText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.heading}>History</Text>
          </View>
 
          {loading ? (
            <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
          ) : data.length === 0 ? (
            <Text style={styles.empty}>No deleted tasks yet.</Text>
          ) : (
            <FlatList
              data={data}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.item}>
                  <Text style={styles.itemTitle}>
                    {item.day} • {item.time} - {item.petName}
                  </Text>
                  <Text style={[styles.itemText, styles.strike]}>
                    {item.task}
                  </Text>
                  <Text style={styles.deletedAt}>
                    Deleted:{" "}
                    {new Date(item.deletedAt).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </Text>
                </View>
              )}
            />
          )}
 
        </BlurView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  blurLayer: { flex: 1, padding: 16 },
  topLayer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  topText: { fontSize: 16, fontWeight: "600", color: "#fff" },
  heading: { fontSize: 20, fontWeight: "700", color: "#fff" },
  empty: { textAlign: "center", color: "#fff", marginTop: 40, fontSize: 16 },
  item: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  itemTitle: { fontWeight: "600", fontSize: 13, color: "#555" },
  itemText: { fontSize: 15, marginTop: 4 },
  strike: { textDecorationLine: "line-through", color: "#aaa" },
  deletedAt: { fontSize: 11, color: "#999", marginTop: 6 },
});