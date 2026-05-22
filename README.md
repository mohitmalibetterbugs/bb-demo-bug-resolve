# ShopifyX — BetterBugs AI Debugging Testbed 🐛

This repository is a purposely engineered, highly complex Next.js application acting as a testbed for testing BetterBugs' AI Debugging capabilities. It features an e-commerce storefront loaded with 14 deep logical defects, concurrent race conditions, and misleading asynchronous APIs designed to trick human debuggers.

Because these errors throw decoupled trace signals across the DevTools Console, Network traces, and State trees, resolving them relies heavily on an AI's ability to seamlessly synthesize cross-domain information (combining bug reproduction screenshots, API traces, and deep source code traversal).

To test the AI, run this application locally and observe the behavior described below using the BetterBugs extension to capture the entire state vector!

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🧩 Bug Registry Master List

### Category 1: Pure Client-Side Logic Flaws

_Zero console errors and zero network traces. Manifest purely via incorrect UI states._

1. **The Double Discount Rehydration** (`src/context/CartContext.tsx`): Applying a coupon and then refreshing the page implicitly mutates the local memory. Since `rehydratedDiscount` evaluates before the active state re-applies the logic, the cart silently deducts the percentage twice on load.
2. **The Dummy Quantity Mapper** (`src/app/products/[id]/page.tsx`): The `+ / -` quantity stepper updates a local `useState` correctly, but the actual `handleAddToCart()` execution logic is hard-coded to ignore that state and always dispatch `1` unit regardless of what the user selected.
3. **Price Boundary Stripping** (`src/components/ProductGrid.tsx`): In the catalog filters, the maximum price equation uses strict less-than syntax (`p.price < priceRange[1]`). Dragging the slider to exactly `$89` silently hides products priced at exactly `$89.00`.
4. **Flawed Email Regex** (`src/app/checkout/page.tsx`): The regex pattern `^[^\s]+@[^\s]+\.[^\s]+$` attempts to enforce formatting but fails to explicitly prohibit multiple special characters. A user can bypass verification completely by entering `user@@domain.com`.

### Category 2: Network / Console Decoys

_Bugs that bounce between APIs and the frontend, producing misleading console traces._

5. **The "Text as JSON" 200 Crash** (`src/app/api/wishlist/sync/route.ts`): Toggling the wishlist triggers a backend sync. The backend correctly updates and returns an HTTP `200 OK` status, but purposefully attaches `Content-Type: text/plain`. The frontend assumes success means JSON, calling `.json()`, which dumps the client into a fatal `TypeError` cascade despite the perfect HTTP pipeline.
6. **Type Marshaling Rejection** (`src/app/api/tracking/view/route.ts`): Next.js page ID parameters evaluate as strings. The client passes this raw string (`"3"`) to a backend endpoint strictly enforcing integer schemas. It yields a `422 Unprocessable Entity`.
7. **The `Promise.all` Inventory Lock** (`src/app/api/inventory/check/route.ts`): the `Cart` page bulk-verifies inventory via a massive `Promise.all` array. The backend is designed to explicitly fail on one specific item (`SKU-3`). Because there is no nested `.catch()` inside the component's map block, the entire `Promise.all` fast-rejects, resulting in an empty tracking mapping that permanently (and silently) blocks Checkout.
8. **The 503 Telemetry Decoy** (`src/app/api/card/meta/route.ts`): Typing an external credit card fires a metadata lookup designed to fail violently with `503 Service Unavailable`. This spams the console with red text—serving as semantic camouflage covering up the _actual_ logic flaw blocking payment.

### Category 3: Asynchronous React Race Conditions

_Timing mismatches where component unmount protection isn't sufficient against live state overwrites._

9. **The Stale Form Clobber** (`src/app/api/user/profile/route.ts`): Upon reaching Checkout, the app queries for default address info, resolving slowly nearly 4 seconds later it mounts. If a fast typist begins filling out their form manually, the delayed fetch resolves mid-stroke and executes an unparameterized state spread—instantly wiping all the manual typing back to the stale database layout!
10. **The Ghost Promise Override** (`src/app/api/coupon/verify/route.ts`): Applying a huge discount (which validates slowly) followed immediately by a small discount (which connects rapidly) triggers two overlapping promises without an `AbortController`. The small discount updates the UI safely. Seconds later, the heavy discount's trailing "Ghost Promise" resolves, mutating the discount behind the user's back without their interaction.
11. **Eager Hydration Cart Wipe** (`src/context/CartContext.tsx`): The `useEffect` dictating cart persistence maps directly onto the `cartItems` value. Because local memory isn't gated properly against hydration constraints, the component initially mounts reading `cartItems = []` and instantly pushes that to localStorage BEFORE the load effect attempts to pull the old memory.

### Category 4: React Architecture & Lifecycle Bugs

_Advanced React-specific issues like identity instability, stale closures, and render bottlenecks._

12. **Stale Closure in removeFromCart** (`src/context/CartContext.tsx`): The `removeFromCart` function uses the `cartItems` variable directly instead of the functional updater `prev => ...`, but `cartItems` is omitted from the `useCallback` dependency array. Removing an item will result in the cart silently reverting to its initial state upon mount.
13. **Reference Identity Infinite Loop** (`src/components/ProductGrid.tsx`): A derived object `layout` is created on every render. It is used as a dependency in a `useEffect` that calls `setConfig` with a new object literal. This creates an infinite re-render loop that significantly degrades performance.
14. **Context Render Bomb** (`src/context/CartContext.tsx`): Added `lastInteraction` timestamp to `CartContext` which updates on every mouse move. Since all main pages use the cart context, this causes the entire application to re-render 60+ times per second.

### Category 5: Cross-Layer Signal Bugs

_Bugs that require correlating console output **and** network traces simultaneously to diagnose. Zero chance of spotting the root cause from either source alone._

15. **The Silent Price Drift** (`src/app/cart/page.tsx` + `src/app/api/price/sync/route.ts`): When the cart loads it calls `POST /api/price/sync` to validate live prices. The API silently adds a `$0.99` merchant surcharge to every item and returns the adjusted prices under `merchant_tier: STANDARD`. The frontend stores these server prices in `syncedPrices` and uses them to compute the cart total — but continues displaying the **original** local prices on each line item. The console emits a `[PriceSync]` diff log per item and a final `Drift: +$N.NN` summary, yet the UI shows each product at its original price. The result: the displayed total is **higher than the sum of the visible line items** by exactly `$0.99 × quantity of distinct products`. Diagnosable only by cross-referencing the `[PriceSync]` console entries with the network response body for `POST /api/price/sync`.

16. **The Preference Retry Storm** (`src/app/checkout/page.tsx` + `src/app/api/user/preferences/route.ts`): On reaching Checkout the app fires `GET /api/user/preferences` to load UI settings. The endpoint always returns `503` with a `retry_after_ms: 150` field. The client reads that field and schedules a retry with `setTimeout` — but there is no attempt cap and no cleanup on unmount. The result: a self-perpetuating storm of `GET /api/user/preferences` requests every ~430ms (280ms server delay + 150ms backoff), visible as a flood of 503 entries in the Network tab. The console emits `[Preferences] Service down (attempt N). Retrying...` on every cycle. Even after navigating away from Checkout the timers keep firing because no abort or unmount guard was added.

17. **The Analytics Response Race** (`src/components/ProductGrid.tsx` + `src/app/api/analytics/event/route.ts`): Every time the user changes category or sort order, `ProductGrid` fires `POST /api/analytics/event` to record the interaction and receive a fresh `trendingIds` list. The API intentionally responds after a **random 100–1900ms delay**. Because there is no `AbortController` the previous in-flight request is never cancelled. When filters are changed rapidly, multiple requests are simultaneously in-flight and the last one to **resolve** (not the last one to **fire**) wins — overwriting `trendingIds` with stale data. The console logs show `[Analytics] Event EVT-xxx resolved in Nms` lines arriving out of chronological order relative to their fire timestamps, and the "Trending Now" section flickers between different product sets depending on network jitter.

---

_Built to stress-test high-tier engineering agents. Good luck debugging!_
