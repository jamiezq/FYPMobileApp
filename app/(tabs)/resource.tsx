/**
 * References used:
 * - Flatlist:
 *   https://reactnative.dev/docs/flatlist
 *
 * - Clipboard:
 *   https://docs.expo.dev/versions/latest/sdk/clipboard/
 */

import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Resource = {
  id: string;
  name: string;
  category: "Emergency" | "Authority" | "Guideline";
  contact?: string;
  description?: string;
};

// Only Singapore for demonstration purposes
const localResources: Record<string, Resource[]> = {
  Singapore: [
    {
      id: "1",
      name: "Police",
      category: "Emergency",
      contact: "999",
    },
    {
      id: "2",
      name: "Fire & Ambulance",
      category: "Emergency",
      contact: "995",
    },
    {
      id: "3",
      name: "SCDF",
      category: "Authority",
      contact: "1800 286 5555",
    },
    {
      id: "4",
      name: "National Environment Agency",
      category: "Authority",
      contact: "1800 2255 632",
    },
    {
      id: "5",
      name: "Earthquake Safety Guidelines",
      category: "Guideline",
      description: "Drop, Cover, Hold during earthquakes.",
    },
    {
      id: "6",
      name: "Flood Safety Guidelines",
      category: "Guideline",
      description: "Avoid flooded areas and move to higher ground.",
    },
  ],
};

export default function Resource() {
  const [country, setCountry] = useState<string | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [search, setSearch] = useState("");

  const copyToClipboard = async (number: string) => {
    await Clipboard.setStringAsync(number);
    Alert.alert("Copied", `${number} copied to clipboard`);
  };

  useEffect(() => {
    (async () => {
      setCountry("Singapore");
      setResources(localResources["Singapore"]);
    })();
  }, []);

  const filtered = resources.filter((r) =>
    (r.name + r.category + (r.contact ?? "") + (r.description ?? ""))
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Loading state
  if (!country) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        {/* Title */}
        <Text style={styles.title}>Current location: {country}</Text>

        {/* Search Bar */}
        <TextInput
          placeholder="Search name, contact number or guideline ..."
          value={search}
          onChangeText={setSearch}
          style={styles.search}
        />

        {/* Cards */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              {item.contact && (
                <View style={styles.contactRow}>
                  <Text style={styles.contact}>Contact: {item.contact}</Text>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={() => copyToClipboard(item.contact!)}
                  >
                    <Text style={styles.copyText}>Copy</Text>
                  </TouchableOpacity>
                </View>
              )}

              {item.description && (
                <Text style={styles.description}>{item.description}</Text>
              )}

              <Text style={styles.category}>{item.category}</Text>
            </View>
          )}
        />
      </View>

      {/* Floating note */}
      <Text style={styles.bottomText}>
        Location is used only to provide nearby disaster alerts and local
        resources.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  screen: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },
  search: {
    borderWidth: 1,
    borderColor: "#cccccc",
    padding: 10,
    borderRadius: 12,
    marginBottom: 20,
  },
  card: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#4682A9",
    marginBottom: 20,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "white",
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  contact: {
    fontSize: 14,
    color: "white",
  },
  copyButton: {
    width: 100,
    paddingVertical: 8,
    backgroundColor: "white",
    borderRadius: 20,
    alignItems: "center",
  },
  copyText: {
    color: "black",
    fontWeight: "bold",
  },
  description: {
    fontSize: 14,
    marginBottom: 2,
    color: "white",
  },
  category: {
    fontSize: 12,
    color: "white",
    opacity: 0.5,
    marginTop: 2,
  },
  bottomText: {
    color: "#666666",
    fontSize: 12,
    textAlign: "center",
    paddingBottom: 20,
  },
});
