import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Product } from "../store/useCartStore";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export const ProductCard = React.memo(
  ({ product, onAddToCart }: ProductCardProps) => {
    // Rule A Visual Logic Guard: Rating >= 4.5 and Price >= 1000
    const isPremiumTier = product.rating >= 4.5 && product.price >= 1000;

    return (
      <View
        style={[
          styles.cardContainer,
          isPremiumTier && styles.premiumCardBorder,
        ]}
      >
        {isPremiumTier && (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumBadgeText}>PREMIUM TIER</Text>
          </View>
        )}

        <Image
          source={{ uri: product.thumbnail }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.infoContainer}>
          <Text style={styles.productTitle} numberOfLines={1}>
            {product.title}
          </Text>
          <Text style={styles.productRating}>
            ⭐ {product.rating.toFixed(1)}
          </Text>
          <Text style={styles.productPrice}>
            ${product.price.toLocaleString()}
          </Text>
          <Text style={styles.productStock}>Stock: {product.stock} units</Text>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onAddToCart(product)}
            activeOpacity={0.7}
          >
            <Text style={styles.addButtonText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    margin: 8,
    flex: 1,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "#EFEFEF",
  },
  premiumCardBorder: {
    borderColor: "#D4AF37", // Distinct Gold Border
    borderWidth: 1.5,
  },
  premiumBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#D4AF37",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 10,
  },
  premiumBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  productImage: {
    width: "100%",
    height: 150,
    backgroundColor: "#F5F5F5",
  },
  infoContainer: {
    padding: 12,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  productRating: {
    fontSize: 12,
    color: "#666666",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  productStock: {
    fontSize: 11,
    color: "#888888",
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: "#1A1A1A",
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
