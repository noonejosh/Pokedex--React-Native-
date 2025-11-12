import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack>
    <Stack.Screen 
      name="index" 
      options={{
        title: "Home", 
        headerTitleAlign: "center", 
        headerTitleStyle: { 
          fontWeight:"bold", fontSize:20
          }
        }}
    />
    <Stack.Screen 
      name="details" 
      options={{
        title: "Details", 
        headerTitleAlign: "center", 
        headerTitleStyle: { 
          fontWeight:"bold", fontSize:20
        },
        headerBackButtonDisplayMode: "minimal",
      }}
    />
  </Stack>;
}
