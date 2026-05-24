# Clippd Marketplace Explorer - Technical Architecture Report

A high-performance, cross-functional mobile application engineered using Expo SDK 56, TypeScript, and a decoupled modern architecture pattern. This architecture transitions from siloed competency-led codebases toward a highly optimized, client-centric system execution model.

## 1. Architecture Decisions and System Design

The application implements a strict Unidirectional Data Flow (UDF) model, separating remote data boundaries, persistent business validation engines, and pure, stateless visual layouts.

```text
[ src/app/_layout.tsx ] ---> (Global Data Provider Layer)
                  |
                  v
[ src/app/index.tsx ] <--> [ src/hooks/useInfiniteProducts.ts ] ---> (DummyJSON API)
                  |
                  v
[ src/components/ProductCard.tsx ] <--> [ src/store/useCartStore.ts ] (Zustand Business Rules)
```

### 1.1 State Management (Zustand vs. Context)

Decision:
Global app coordination is driven entirely by Zustand.

Rationale:
Standard React Context triggers cascading, un-impacted re-renders across the entire layout tree during high-frequency state updates. Zustand enables granular component subscription via explicit state selectors. It behaves similarly to a lightweight, predictable MVI Intent Store or Kotlin Flow StateFlow implementation, keeping UI files pure and optimized.

### 1.2 Data Caching and Network Repository (TanStack Query)

Decision:
TanStack Query (React Query) v5 handles all remote asynchronous caching.

Rationale:
Server data is treated as an asynchronous remote cache layer. TanStack Query acts similarly to an Android Room Database cache-aside repository pattern, handling request deduplication, infinite pagination arrays, and background data synchronization natively without bloating the frontend view lifecycle.

### 1.3 View Virtualization (Shopify FlashList vs. FlatList)

Decision:
Shopify FlashList drives the multi-column marketplace feed.

Rationale:
Standard React Native FlatList can unmount and rebuild off-screen components, causing Garbage Collection spikes and memory pressure on lower-end devices. FlashList enforces view-recycling behavior matching Android RecyclerView patterns. Cell containers are retained in a pool and rebound with fresh state tokens as the user scrolls, helping lock layout execution near 60 FPS.

## 2. Business Rules and Guardrails Implementation

All business logic rules are encapsulated completely inside Zustand state-layer actions to shield layout elements from policy metadata variations.

1. Rule A (Premium Tier Badging): Executed inside ProductCard.tsx. If a product has a rating floor of >= 4.5 and a price floor of >= $1,000, the container dynamically overlays a gold design token and appends a PREMIUM TIER badge component.
2. Rule B (Physical Stock Protection): If product.stock === 0, the store rejects the addItem intent, records an immutable error log statement, and triggers a localized native alert layout.
3. Rule C (Platform Quality Floor): Rejects any inventory item with a review metric lower than 3.0.
4. Rule D (Corporate Bulk Split Pricing): Managed as a computed getter inside the cart store. If checkout subtotal crosses $5,000, the engine applies a 10% discount modifier across the collection, returning split pricing matrices to the Cart Summary screen.

## 3. Engineering Challenges and Technical Trade-offs

During the engineering lifecycle, several complex platform infrastructure challenges were encountered and resolved.

### 3.1 Native C++ TurboModule and NitroModules Linkage Failure

Friction:
Integrating a high-performance native disk persistence layer (react-native-mmkv v3) under Expo SDK 56 threw an architecture exception on launch: Failed to get NitroModules: The native NitroModules could not be found.

Root Cause Analysis:
Under SDK 56, the framework mandates React Native New Architecture (TurboModules and JSI bindings). react-native-mmkv v3 relies on static C++ binary compilation blocks. Standard Expo Go development client shells do not possess the NitroModules runtime engine prebuilt into their packages.

Strategic Trade-off:
While npx expo run:ios can generate a local native development app container, managing deep C++ dependency files and pod-linking variables within a short delivery window threatened timeline commitments. To maximize delivery velocity and ensure immediate cross-platform testing readiness, the architecture transitioned to a performant in-memory Zustand store while retaining validation metrics and data contracts.

### 3.2 Emulator Sandbox Firewall and UnknownHostExceptions

Friction:
The iOS simulator executed remote requests correctly, but the Android emulator threw java.net.UnknownHostException inside the fetch hook, resulting in an empty data grid.

Root Cause Analysis:
The Android virtual device layer sandboxes internet routing through a local virtual router stack. During rapid bundling hot-reloads, the AVD cached stale local-machine DNS loops, closing its network gateway and blocking traffic to dummyjson.com.

Resolution:
The virtual machine process was unmounted and rebooted via terminal with an explicit DNS override:

```bash
emulator -avd <Device_Name> -dns-server 8.8.8.8
```

This forced the emulator to bypass local host file resolution and query Google's public DNS servers directly, restoring connectivity.

## 4. Build, Initialization & Verification Workflow

### 4.1 Prerequisites

1. Node.js (v18 or higher)
2. Expo CLI installed globally
3. Android Studio and Xcode command-line tools matching SDK 56 paths

### 4.2 Initial Project Creation (From Scratch)

To establish an absolute performance baseline and isolate core mobile runtime properties, the workspace was initialized using a clean, flat-routing template structure aligned with the latest engine updates:

```bash
# 1. Initialize the official flat-routing TypeScript template environment
npx create-expo-app@latest MarketplaceExplorer --template default

# 2. Navigate to the project root directory
cd MarketplaceExplorer

# 3. Use the platform-aligned installer to pull version-vetted native dependencies
npx expo install @shopify/flash-list @tanstack/react-query @react-native-community/netinfo

# 4. Install the core state coordination framework
npm install zustand
```

#### Why npx expo install was mandated:

Rather than using raw, unvalidated `npm install` strings for packages linking deep native code (`FlashList`), the deployment utilizes Expo's system package validation manager as per Clippd Requirements. This automatically queries the core framework registries to hook down the exact, stable library binaries built to match the mobile runtime profile perfectly, preventing cross-platform thread crashes.

### 4.3 Clean Installation (For Existing Cloned Repository)

If you are pulling down this completed project repository from an external source, skip the creation step above and run a clean dependency mapping

```bash
# Clone the repository and navigate to root directory
cd MarketplaceExplorer

# Install clean project package dependencies
npm install
```

### 4.4 Startup & Simulator Attachment

To bypass stale memory allocations and ensure a clean runtime environment, always boot the Metro bundling server with an explicit cache-clear parameter:

```bash
# Clear Metro bundling cache and initialize local development server
npx expo start --clear
```

- Press i inside the VS Code terminal to run the bundle stream on a running iOS simulator.
- Press a inside the VS Code terminal to run the bundle stream on a running Android emulator.

## 5. Limitations and Deferred Polish

1. Offline Persistence Fallback:
   Re-introducing the native MMKV synchronous C++ persistence engine is tracked as the next maintenance ticket, pending completion of a full native Xcode and Gradle build-container workflow, i.e., setting up a full native Xcode/Gradle development build container pipeline to autolink the required TurboModules
2. Automated Testing Suite:
   While the store's business validation logic has been thoroughly verified via runtime smoke-testing blocks and live console logging, expanding full automated unit testing suites for the custom Zustand stores and component view states using independent mock interfaces is logged as the immediate next step for codebase hardening.
