import { FlashList } from "@shopify/flash-list";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

// 1. One-level flat relative folder paths
import { ProductCard } from "../components/ProductCard";
import { useInfiniteProducts } from "../hooks/useInfiniteProducts";
import { useCartStore } from "../store/useCartStore";

export default function HomeScreen() {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { addItem, errorMessage, clearError } = useCartStore();

  // Search token debouncer to optimize network request spikes
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 400);

    return () => clearTimeout(handler);
  }, [searchText]);

  // Handle direct custom Zustand validation alerts
  useEffect(() => {
    if (errorMessage) {
      Alert.alert("Cart Activity Guardrail", errorMessage, [
        { text: "Acknowledge", onPress: () => clearError() },
      ]);
    }
  }, [errorMessage]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    refetch,
    isRefetching,
  } = useInfiniteProducts(debouncedSearch);

  // Flatten the multi-page TanStack response array into an active iterable dataset
  // Robust fallback array parser ensuring total dataset conversion safety
  const productsList = data?.pages
    ? data.pages.flatMap((page: any) => {
        if (!page) return [];
        // Handle standard nested object or direct array page layouts safely
        return Array.isArray(page.products)
          ? page.products
          : Array.isArray(page)
            ? page
            : [];
      })
    : [];

  // --- DIAGNOSTIC DATA PROBES ---
  useEffect(() => {
    console.log("📊 --- RE-RENDER DIAGNOSTIC SWEEP ---");
    console.log("🔄 React Query Query Status:", status);
    console.log("📂 Is Data Object Defined?", !!data);

    if (data) {
      console.log("📑 Number of Pages in Cache:", data.pages?.length);
      console.log(
        "📌 Shape of Page 0 payload:",
        typeof data.pages[0],
        Object.keys(data.pages[0] || {}),
      );
      if (data.pages[0] && data.pages[0].products) {
        console.log(
          "📦 Raw Array Type check:",
          Array.isArray(data.pages[0].products),
        );
        console.log(
          "📏 Raw Array Length count inside Page 0:",
          data.pages[0].products?.length,
        );
      }
    }
    console.log(
      "📐 Final Computed productsList Length for UI:",
      productsList.length,
    );
    console.log("📊 --- END DIAGNOSTIC SWEEP ---");
  }, [data, status, productsList]);

  if (status === "pending" && !isRefetching) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#1A1A1A" />
        <Text style={styles.loadingText}>
          Initializing Marketplace Inventory...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screenContainer}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Marketplace Explorer</Text>
        <TextInput
          style={styles.searchBar}
          placeholder="Search items (e.g., Apple, laptop, smartphone)..."
          placeholderTextColor="#888888"
          value={searchText}
          onChangeText={setSearchText}
          clearButtonMode="while-editing"
          autoCapitalize="none"
        />
      </View>

      <FlashList
        data={productsList}
        renderItem={({ item }) => (
          <ProductCard product={item} onAddToCart={(prod) => addItem(prod)} />
        )}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        estimatedItemSize={260} // Crucial view recycling calculation metrics floor
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListFooterComponent={() =>
          isFetchingNextPage ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color="#1A1A1A" />
            </View>
          ) : null
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No inventory entries found matching query criteria.
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: "#F9F9F9",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666666",
  },
  headerContainer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderColor: "#EFEFEF",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  searchBar: {
    height: 44,
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#1A1A1A",
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#888888",
    textAlign: "center",
  },
});
