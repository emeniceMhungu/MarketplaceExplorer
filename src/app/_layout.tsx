import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Tabs } from "expo-router";

// Initialize the global QueryClient cache engine
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Tabs screenOptions={{ headerShown: false }}>
          {/* Maps your primary home grid to the first icon slot */}
          <Tabs.Screen name="index" options={{ title: "Marketplace" }} />
          {/* Maps your calculation cart metrics to the second icon slot */}
          <Tabs.Screen name="explore" options={{ title: "Cart Summary" }} />
        </Tabs>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
