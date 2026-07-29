import { useEffect, useState } from "react";
import { Button, Text, TextInput, View } from "react-native";

const API_URL = "http://192.168.0.182:8000";

export default function Index() {
  const [titles, setTitles] = useState<{ id: number; name: string }[]>([]);
  const [selectedTitleId, setSelectedTitleId] = useState<number | null>(null);
  const [titleText, setTitleText] = useState("");
  const [description, setDescription] = useState("");
  const loadTitles = () => {
    fetch(`${API_URL}/titles`)
      .then((res) => res.json())
      .then((data) => setTitles(data))
      .catch((err) => console.log("Failed to fetch titles:", err));
  };

  useEffect(() => {
    loadTitles();
  }, []);

  const handlePickExisting = (id: number, name: string) => {
    setSelectedTitleId(id);
    setTitleText(name);
  };

  const handleDone = async () => {
    try {
      let titleId = selectedTitleId;
      if (!titleId && titleText.trim()) {
        const res = await fetch(`${API_URL}/titles`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: titleText }),
        });
        const newTitle = await res.json();
        titleId = newTitle.id;
        loadTitles();
      }
      if (!titleId) {
        console.log("No title selected or typed.");
        return;
      }
      await fetch(`${API_URL}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title_id: titleId, description }),
      });

      console.log("Entry submitted!");
      setTitleText("");
      setSelectedTitleId(null);
      setDescription("");
    } catch (err) {
      console.log("Failed to submit:", err);
    }
  };
  return (
    <View style={{ padding: 20, marginTop: 60 }}>
      <Text>Pick an existing title:</Text>
      {titles.map((title) => (
        <Button
          key={title.id}
          title={title.name}
          onPress={() => handlePickExisting(title.id, title.name)}
        />
      ))}

      <Text style={{ marginTop: 20 }}>Title (or type a new one):</Text>
      <TextInput
        value={titleText}
        onChangeText={(text) => {
          setTitleText(text);
          setSelectedTitleId(null);
        }}
        placeholder="Title name"
        style={{ borderWidth: 1, padding: 10, marginTop: 10 }}
      />

      <Text style={{ marginTop: 20 }}>Description:</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Type here"
        style={{ borderWidth: 1, padding: 10, marginTop: 10 }}
      />

      <View style={{ marginTop: 20 }}>
        <Button title="Done" onPress={handleDone} />
      </View>
    </View>
  );
}