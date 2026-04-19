import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  ListRenderItem,
  StyleSheet,
} from "react-native";

type Student = {
  id: number;
  name: string;
  grade_section: string;
};

const API = `${process.env.EXPO_PUBLIC_API_URL}:3000/students` || "";

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState<string>("");
  const [grade_section, setGradeSection] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadStudents = async () => {
    const res = await fetch(API);
    const data: Student[] = await res.json();
    setStudents(data);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const saveStudent = async () => {
    if (!name || !grade_section) return;

    const payload = { name, grade_section };

    if (editingId) {
      await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    setName("");
    setGradeSection("");
    setEditingId(null);
    loadStudents();
  };

  const editStudent = (student: Student) => {
    setName(student.name);
    setGradeSection(student.grade_section);
    setEditingId(student.id);
  };

  const deleteStudent = async (id: number) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadStudents();
  };

  const renderItem: ListRenderItem<Student> = ({ item }) => (
    <View style={styles.itemContainer}>
      <View>
        <Text>ID: {item.id}</Text>
        <Text>Name: {item.name}</Text>
        <Text>Grade & Section: {item.grade_section}</Text>
      </View>

      <View style={styles.itemButtons}>
        <Button title="Edit" onPress={() => editStudent(item)} />
        <Button title="Delete" onPress={() => deleteStudent(item.id)} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Student CRUD</Text>

      <TextInput
        placeholder="Student Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Grade & Section"
        value={grade_section}
        onChangeText={setGradeSection}
        style={styles.input}
      />

      <Button
        title={editingId ? "Update Student" : "Add Student"}
        onPress={saveStudent}
      />

      <FlatList
        data={students}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 50, paddingTop: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40, // add space from top
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  itemContainer: {
    padding: 15,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
  },
  itemButtons: {
    justifyContent: "space-between",
    gap: 6,
  },
});
