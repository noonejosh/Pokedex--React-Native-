import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View, Image, StyleSheet, TextInput, TouchableOpacity } from "react-native";
import { colorsByType } from "@/assets/colors/pokemonColorTypes";

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  types: PokemonType[];
}
interface PokemonType{
  type: {
    name: string;
    url: string;
  }
}


export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<string>("All");
  
  useEffect(() => {
    fetchPokemons(); 
  }, []);

  async function fetchPokemons() {
    try {
      const response = await fetch("https://pokeapi.co/api/v2/pokemon/?limit=200");
      const data = await response.json(); // ✅ fixed
      
      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon: Pokemon) => {
          // @ts-ignore
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return{
            name: pokemon.name,
            image: details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
          };
        })
      )
      setPokemons(detailedPokemons);
      // derive unique types and store
      const setOfTypes = new Set<string>();
      detailedPokemons.forEach(p => p.types.forEach((t: any) => setOfTypes.add(t.type.name)));
      const sorted = Array.from(setOfTypes).sort();
      setTypes(["All", ...sorted]);
    } catch (e) {
      console.log(e);
    }
  }

  // filter pokemons by search (case-insensitive)
  const filteredPokemons = pokemons.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesType = selectedType === "All" || p.types.some(t => t.type.name === selectedType);
    return matchesSearch && matchesType;
  });

  return (
    <ScrollView
      contentContainerStyle={{
        gap:16,
        padding:16,
        margin:0,
        justifyContent: "center",
        alignContent: "center",
      }}
    >
      {/* type filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {types.map((t) => {
          const active = selectedType === t;
          const bg = t === "All" ? "#ddd" : (colorsByType[t as keyof typeof colorsByType] || "#ddd");
          return (
            <TouchableOpacity
              key={t}
              onPress={() => setSelectedType(t)}
              style={[
                styles.typeButton,
                { backgroundColor: active ? bg : "#fff", borderColor: bg },
              ]}
            >
              <Text style={[styles.typeButtonText, { color: active ? "#fff" : "#222" }]}>{t}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
+
      <TextInput
        style={styles.searchInput}
        placeholder="Search Pokémon..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        clearButtonMode="while-editing"
      />

      {filteredPokemons.map((pokemon: any) => (
        <Link
          key={pokemon.name}
          href={{ pathname:"/details", params: { name: pokemon.name } }}
        >
          <View key={pokemon.name} style={{
            // @ts-ignore
            backgroundColor: colorsByType[pokemon.types[0].type.name] + 70,
            padding: 20,
            borderRadius: 20,
            justifyContent: "center",
            alignContent: "center",
            marginBottom: 12,
          }}>
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.type}>
              {pokemon.types.map((t: PokemonType) => t.type.name).join(" | ")}
            </Text>
            <View style={{
              flexDirection: "row",
            }}>
              <Image 
                source={{uri: pokemon.image}}
                style={{ width: 150, height: 150}}
              />
              <Image 
                source={{uri: pokemon.imageBack}}
                style={{ width: 150, height: 150}}
              />
            </View>
          </View>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#fff",
    marginBottom: 12,
    fontSize: 16,
    elevation: 1,
  },
  typeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  typeButtonText: {
    fontWeight: "600",
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: "center",
  },
  type: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'gray',
    textAlign: "center",
  }
})