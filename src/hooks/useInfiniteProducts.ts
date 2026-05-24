import { useInfiniteQuery } from "@tanstack/react-query";
import { Product } from "../store/useCartStore";

interface APIProductResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

const LIMIT = 20;

const fetchProductsPage = async ({
  pageParam = 0,
  queryKey,
}: {
  pageParam: number;
  queryKey: any[];
}): Promise<APIProductResponse> => {
  const [_key, debouncedSearch] = queryKey;
  const searchToken = debouncedSearch ? String(debouncedSearch).trim() : "";

  let targetUrl = "";

  if (searchToken.length > 0) {
    targetUrl = `https://dummyjson.com/products/search?q=${encodeURIComponent(searchToken)}&limit=${LIMIT}&skip=${pageParam}`;
  } else {
    targetUrl = `https://dummyjson.com/products?limit=${LIMIT}&skip=${pageParam}`;
  }

  console.log("📡 [HTTP REQ] Initiating remote fetch to endpoint:", targetUrl);

  try {
    const response = await fetch(targetUrl);

    console.log(
      "📡 [HTTP RES] Connection status code:",
      response.status,
      "OK:",
      response.ok,
    );

    if (!response.ok) {
      console.log("❌ [HTTP ERROR] Server returned non-200 block status.");
      throw new Error(`Server response error: Status ${response.status}`);
    }

    const rawData = await response.json();

    console.log(
      "📡 [DATA PROBE] Raw JSON conversion keys:",
      Object.keys(rawData || {}),
    );
    if (rawData && Array.isArray(rawData.products)) {
      console.log(
        '📡 [DATA PROBE] Success: "products" array found. Item count:',
        rawData.products.length,
      );
    } else {
      console.log(
        '⚠️ [DATA PROBE] Warning: "products" field missing or not an array structure.',
      );
    }

    return rawData;
  } catch (error: any) {
    console.log(
      "🚨 [NETWORK CRASH] Unhandled network/parsing error captured inside hook:",
      error?.message || error,
    );
    throw error;
  }
};

export const useInfiniteProducts = (debouncedSearchToken: string) => {
  return useInfiniteQuery({
    queryKey: ["products-feed", debouncedSearchToken],
    queryFn: fetchProductsPage,
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + LIMIT;
      return nextSkip < lastPage.total ? nextSkip : undefined;
    },
    staleTime: 1000 * 60 * 5,
  });
};
