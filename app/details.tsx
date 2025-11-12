import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View, Text, Image, TouchableOpacity } from "react-native";
import { colorsByType } from "@/assets/colors/pokemonColorTypes";
import { SafeAreaView } from "react-native-safe-area-context";


export default function Index() {
  const { name } = useLocalSearchParams();
  const [pokemon, setPokemon] = useState<any | null>(null);
  const [expanded, setExpanded] = useState({ types: false, abilities: false, stats: false, moves: false, dimensions: false });
  
  useEffect(() => {
    if(name){
        fetchPokemonByName(name as string);
    }
  },[name])
  async function fetchPokemonByName(name:string){
    try {
        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${name}`
        );
        const data = await response.json();
        setPokemon(data)
    } catch (error) {
        console.log(error)
    }
  }

  const toggleSection = (section: keyof typeof expanded) => {
    setExpanded(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
            contentContainerStyle={{
                padding:16,
            }}
        >
            {pokemon && (
                <View style={styles.card}>
                    <Text style={styles.name}>
                        {pokemon.name} {pokemon.id ? `#${pokemon.id}`: ""} 
                    </Text>
    
                    <View style={[styles.spritesRow, {// @ts-ignore
                        backgroundColor: colorsByType[pokemon.types[0].type.name as string] + 70 
                    }]}>
                        {pokemon.sprites?.front_default && (
                            <Image source={{ uri: pokemon.sprites.front_default }} style={styles.sprite} />
                        )}
                    </View>

                    <TouchableOpacity onPress={() => toggleSection("types")}>
                    <Text style={styles.sectionTitle}>Types {expanded.types ? "▼" : "▶"}</Text>
                    </TouchableOpacity>
                    {expanded.types && <Text>{pokemon.types.map((t: any) => t.type.name).join(" | ")}</Text>}

                    <TouchableOpacity onPress={() => toggleSection("abilities")}>
                    <Text style={styles.sectionTitle}>Abilities {expanded.abilities ? "▼" : "▶"}</Text>
                    </TouchableOpacity>
                    {expanded.abilities && (
                    <Text>
                        {pokemon.abilities
                        .map((a: any) => a.ability.name + (a.is_hidden ? " (hidden)" : ""))
                        .join(", ")}
                    </Text>
                    )}

                    <TouchableOpacity onPress={() => toggleSection("stats")}>
                    <Text style={styles.sectionTitle}>Stats {expanded.stats ? "▼" : "▶"}</Text>
                    </TouchableOpacity>
                    {expanded.stats && pokemon.stats.map((s: any) => (
                        <Text key={s.stat.name}>
                        {s.stat.name}: {s.base_stat}
                        </Text>
                    ))}

                    <TouchableOpacity onPress={() => toggleSection("moves")}>
                    <Text style={styles.sectionTitle}>Moves (first 10) {expanded.moves ? "▼" : "▶"}</Text>
                    </TouchableOpacity>
                    {expanded.moves && pokemon.moves.slice(0, 10).map((m: any) => (
                        <Text key={m.move.name}>{m.move.name}</Text>
                    ))}

                    <TouchableOpacity onPress={() => toggleSection("dimensions")}>
                    <Text style={styles.sectionTitle}>Dimensions {expanded.dimensions ? "▼" : "▶"}</Text>
                    </TouchableOpacity>
                    {expanded.dimensions && (
                    <>
                        <Text>Height: {pokemon.height} decimeters</Text>
                        <Text>Weight: {pokemon.weight} hectograms</Text>
                    </>
                    )}
                </View>
            )}
        </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "capitalize",
  },
  spritesRow: {
    flexDirection: "row",
    flexWrap: "wrap",         
    justifyContent: "center",
    alignContent: "center",
    borderRadius: 20,
  },
  sprite: {
    width: 250,
    height: 250,
  },
  sectionTitle: {
    marginTop: 12,
    fontWeight: "bold",
  },
})