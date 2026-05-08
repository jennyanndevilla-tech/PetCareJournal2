import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where, } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import db, { auth } from "../../firebase";

type Item = {
  id: string;
  petName: string;
  petType?: string;
  task: string;
  time: string;
  day: string;
  checked: boolean;
  uid: string;
  createdAt: number;
  deletedAt?: number | null;
};
type PetGroup = {
  petName: string;
  tasks: Item[];
};
function groupByPet(items: Item[]): PetGroup[] {
  const map: Record<string, Item[]> = {};
  for (const item of items) {
    const key = item.petName.trim().toLowerCase();
    if (!map[key]) map[key] = [];
    map[key].push(item);
  }
  return Object.entries(map).map(([, tasks]) => ({
    petName: tasks[0].petName,
    tasks,
  }));
}
export default function Dashboard() {
  const [petName, setPetName] = useState("");
  const [task, setTask] = useState("");
  const [day, setDay] = useState("Today");
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [data, setData] = useState<Item[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) { setLoading(false); return; }
      const q = query(
        collection(db, "tasks"),
        where("uid", "==", user.uid),
        where("deletedAt", "==", null)
      );
      const unsubSnap = onSnapshot(q, (snapshot) => {
        const items: Item[] = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Item, "id">) }))
          .sort((a, b) => (b.createdAt as number) - (a.createdAt as number));
        setData(items);
        setLoading(false);
      });
      return () => unsubSnap();
    });
    return () => unsubAuth();
  }, []);

  const addOrUpdate = async () => {
    if (!petName.trim() || !task.trim()) return;
    const user = auth.currentUser;
    if (!user) return;
    const formattedTime = selectedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (editingId) {
      await updateDoc(doc(db, "tasks", editingId), { petName, task, time: formattedTime, day });
      setEditingId(null);
    } else {
      await addDoc(collection(db, "tasks"), { uid: user.uid, petName, task, time: formattedTime, day, checked: false, createdAt: Date.now(), deletedAt: null });
    }
    setPetName(""); setTask(""); setShowModal(false);
  };
  const toggle = async (item: Item) => {
    await updateDoc(doc(db, "tasks", item.id), { checked: !item.checked });
  };
  const remove = async (item: Item) => {
    await updateDoc(doc(db, "tasks", item.id), { deletedAt: Date.now() });
  };
  const hardDelete = async (id: string) => {
    await deleteDoc(doc(db, "tasks", id));
  };
  const startEdit = (item: Item) => {
    setEditingId(item.id); setPetName(item.petName);
    setTask(item.task); setDay(item.day); setShowModal(true);
  };
  const openAddForPet = (name: string) => {
    setEditingId(null); setPetName(name); setTask("");
    setDay("Today"); setSelectedTime(new Date()); setShowModal(true);
  };
  const openAdd = () => {
    setEditingId(null); setPetName(""); setTask("");
    setDay("Today"); setSelectedTime(new Date()); setShowModal(true);
  };
  const petGroups = groupByPet(data);

  return (
    <SafeAreaView style={styles.safeArea}>

      {}
      <LinearGradient
        colors={["#0f0a1e", "#1a0f35", "#0d1a2e"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.appName}>PetCare</Text>
          <Text style={styles.appSub}>Your daily pet journal</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.topBtn} onPress={() => router.push("/history")}>
            <Text style={styles.topBtnText}>🕐</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.topBtn, { backgroundColor: "rgba(239,68,68,0.12)" }]}
            onPress={() => signOut(auth).then(() => router.replace("/"))}
          >
            <Text style={styles.topBtnText}>👋</Text>
          </TouchableOpacity>
        </View>
      </View>

      {}
      {data.length > 0 && (
        <View style={styles.summaryStrip}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNum}>{petGroups.length}</Text>
            <Text style={styles.summaryLabel}>Pets</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNum}>{data.length}</Text>
            <Text style={styles.summaryLabel}>Tasks</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNum, { color: "#6ee7b7" }]}>
              {data.filter(t => t.checked).length}
            </Text>
            <Text style={styles.summaryLabel}>Done</Text>
          </View>
        </View>
      )}
      {}
      {loading ? (
        <ActivityIndicator size="large" color="#a78bfa" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={petGroups}
          keyExtractor={(g) => g.petName}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <Text style={{ fontSize: 44 }}>🐾</Text>
              </View>
              <Text style={styles.emptyTitle}>No pets yet!</Text>
              <Text style={styles.emptySub}>
                Tap "Add New Pet Task" below to get started
              </Text>
            </View>
          }
          renderItem={({ item: group }) => {
            const allDone = group.tasks.every(t => t.checked);
            const doneCount = group.tasks.filter(t => t.checked).length;

            return (
              <View style={styles.petCard}>

                {}
                <View style={styles.petCardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.petName}>
                      {group.petName}
                    </Text>
                    <Text style={styles.petCount}>
                      {doneCount} of {group.tasks.length} done
                    </Text>
                  </View>
                  {allDone ? (
                    <View style={styles.allDoneBadge}>
                      <Text style={styles.allDoneText}>✓ All done!</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.addChip}
                      onPress={() => openAddForPet(group.petName)}
                    >
                      <Text style={styles.addChipText}>＋ Task</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {}
                {group.tasks.map((item, idx) => (
                  <View
                    key={item.id}
                    style={[
                      styles.taskRow,
                      idx < group.tasks.length - 1 && { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
                      item.checked && styles.taskRowDone,
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => toggle(item)}
                      style={[
                        styles.checkbox,
                        item.checked && styles.checkboxChecked,
                      ]}
                    >
                      {item.checked && <Text style={styles.checkTick}>✓</Text>}
                    </TouchableOpacity>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.taskName, item.checked && styles.strikeText]} numberOfLines={1}>
                        {item.task}
                      </Text>
                      <Text style={[styles.taskMeta, item.checked && styles.strikeText]}>
                        {item.day === "Today" ? "Today" : "Tomorrow"}  ·  {item.time}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.iconBtn}
                      onPress={() => startEdit(item)}
                    >
                      <Text style={{ fontSize: 12 }}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconBtn, styles.iconBtnDel]}
                      onPress={() => remove(item)}
                    >
                      <Text style={{ fontSize: 12 }}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ))}

              </View>
            );
          }}
        />
      )}
      {}
      <TouchableOpacity style={styles.fab} onPress={openAdd} activeOpacity={0.85}>
        <LinearGradient
          colors={["#9333ea", "#6d28d9"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.fabInner}
        >
          <Text style={styles.fabText}>＋  Add New Pet Task</Text>
        </LinearGradient>
      </TouchableOpacity>

      {}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>

            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>
              {editingId ? "✏️  Edit Task" : "🐾  New Task"}
            </Text>

            <Text style={styles.modalLabel}>Pet Name</Text>
            <TextInput
              placeholder="e.g. Buddy, Luna, Max..."
              placeholderTextColor="rgba(167,139,250,0.4)"
              style={styles.modalInput}
              value={petName}
              onChangeText={setPetName}
            />
            <Text style={styles.modalLabel}>Task</Text>
            <TextInput
              placeholder="e.g. Feed, Walk, Vet visit..."
              placeholderTextColor="rgba(167,139,250,0.4)"
              style={styles.modalInput}
              value={task}
              onChangeText={setTask}
            />
            <Text style={styles.modalLabel}>Day</Text>
            <View style={styles.dayRow}>
              <TouchableOpacity
                style={[styles.dayBtn, day === "Today" && styles.dayBtnActive]}
                onPress={() => setDay("Today")}
              >
                <Text style={[styles.dayBtnText, day === "Today" && styles.dayBtnTextActive]}>
                  Today
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dayBtn, day === "Tomorrow" && styles.dayBtnActive]}
                onPress={() => setDay("Tomorrow")}
              >
                <Text style={[styles.dayBtnText, day === "Tomorrow" && styles.dayBtnTextActive]}>
                  Tomorrow
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Time</Text>
            <TouchableOpacity style={styles.modalInput} onPress={() => setShowPicker(true)}>
              <Text style={{ color: "#c4b5fd", fontSize: 15, fontWeight: "600" }}>
                🕐  {selectedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </TouchableOpacity>
            {showPicker && (
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display="spinner"
                onChange={(event, date) => {
                  setShowPicker(false);
                  if (date) setSelectedTime(date);
                }}
              />
            )}

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={addOrUpdate}>
                <LinearGradient
                  colors={["#9333ea", "#6d28d9"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.saveBtnInner}
                >
                  <Text style={styles.saveText}>{editingId ? "Update" : "Add Task"}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0f0a1e" },

  topBar: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: 20,
  paddingVertical: 14,
  backgroundColor: "rgba(255,255,255,0.05)",
  borderBottomWidth: 1,
  borderBottomColor: "rgba(255,255,255,0.08)",
  },
  topLeft: { gap: 2 },
  appName: { fontSize: 18, fontWeight: "900", color: "#e2d9f3" },
  appSub: { fontSize: 11, color: "rgba(200,180,255,0.5)", fontWeight: "500" },
  topRight: { flexDirection: "row", gap: 8 },
  topBtn: {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: "rgba(255,255,255,0.07)",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.1)",
  justifyContent: "center",
  alignItems: "center",
  },
  topBtnText: { fontSize: 16 },

  summaryStrip: {
  flexDirection: "row",
  backgroundColor: "rgba(255,255,255,0.05)",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.08)",
  marginHorizontal: 16,
  marginTop: 14,
  borderRadius: 16,
  paddingVertical: 14,
  paddingHorizontal: 20,
  alignItems: "center",
  justifyContent: "space-around",
  },
  summaryItem: { alignItems: "center", flex: 1 },
  summaryNum: { fontSize: 22, fontWeight: "900", color: "#c4b5fd" },
  summaryLabel: { fontSize: 11, color: "rgba(200,180,255,0.5)", fontWeight: "600", marginTop: 2 },
  summaryDivider: { width: 1, height: 32, backgroundColor: "rgba(255,255,255,0.08)" },

  listContent: {
    padding: 16,
    paddingBottom: 110,
    gap: 14,
  },
  emptyWrap: { alignItems: "center", paddingTop: 70, gap: 14 },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.05)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: "#e2d9f3" },
  emptySub: { fontSize: 13, color: "rgba(200,180,255,0.5)", textAlign: "center", paddingHorizontal: 40, lineHeight: 20 },

  petCard: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
  },
  petCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.07)",
  },
  petName: { fontSize: 16, fontWeight: "800", color: "#e2d9f3" },
  petCount: { fontSize: 12, fontWeight: "600", marginTop: 1, color: "rgba(200,180,255,0.5)" },
  allDoneBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "rgba(110,231,183,0.12)",
    borderWidth: 1,
    borderColor: "rgba(110,231,183,0.3)",
  },
  allDoneText: { fontSize: 11, fontWeight: "700", color: "#6ee7b7" },
  addChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(168,85,247,0.25)",
    borderWidth: 1,
    borderColor: "rgba(168,85,247,0.4)",
  },
  addChipText: { color: "#d8b4fe", fontSize: 12, fontWeight: "800" },

  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  taskRowDone: { opacity: 0.5 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "rgba(168,85,247,0.6)",
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#7c3aed",
    borderColor: "#7c3aed",
  },
  checkTick: { color: "#fff", fontSize: 12, fontWeight: "900" },
  taskName: { fontSize: 15, fontWeight: "600", color: "#e2d9f3" },
  taskMeta: { fontSize: 12, color: "rgba(200,180,255,0.4)", marginTop: 2 },
  strikeText: { textDecorationLine: "line-through", color: "rgba(200,180,255,0.3)" },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  iconBtnDel: {
    backgroundColor: "rgba(239,68,68,0.1)",
    borderColor: "rgba(239,68,68,0.2)",
  },

  fab: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "#6d28d9",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  fabInner: {
    paddingVertical: 16,
    alignItems: "center",
  },
  fabText: { color: "#fff", fontWeight: "800", fontSize: 16, letterSpacing: 0.3 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#1a0f35",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "center",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#e2d9f3",
    textAlign: "center",
    marginBottom: 8,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#a78bfa",
    marginTop: 14,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  modalInput: {
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 13,
    borderRadius: 12,
    fontSize: 15,
    color: "#e2d9f3",
  },
  dayRow: { flexDirection: "row", gap: 10 },
  dayBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  dayBtnActive: { backgroundColor: "#7c3aed", borderColor: "#7c3aed" },
  dayBtnText: { fontSize: 14, fontWeight: "600", color: "#a78bfa" },
  dayBtnTextActive: { color: "#fff" },
  modalBtnRow: { flexDirection: "row", gap: 12, marginTop: 22 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  cancelText: { color: "#a78bfa", fontWeight: "700", fontSize: 15 },
  saveBtn: { flex: 2, borderRadius: 12, overflow: "hidden" },
  saveBtnInner: { paddingVertical: 14, alignItems: "center" },
  saveText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});