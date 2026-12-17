import { describe, expect, it } from "vitest";
import { createRohanDemoProfile } from "@/lib/demo-data";
import {
  clearWorkspaceState,
  createInitialState,
  loadWorkspaceState,
  saveWorkspaceState,
  STORAGE_KEY,
  type StorageBackend,
} from "@/lib/storage";
import { validateProfileInput } from "@/lib/validation";

function createMemoryStorage(initial: Record<string, string> = {}): StorageBackend {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("Onboarding form validation", () => {
  it("prevents negative limits, negative balances, and out-of-range scores", () => {
    const result = validateProfileInput({
      creditScoreText: "250",
      creditCardLimitText: "-1000",
      outstandingBalanceText: "-500",
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "-1",
      discrepancyType: "none",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    });

    expect(result.valid).toBe(false);
    expect(result.profile).toBeNull();
    expect(result.errors.creditScoreText).toBeDefined();
    expect(result.errors.creditCardLimitText).toBeDefined();
    expect(result.errors.outstandingBalanceText).toBeDefined();
    expect(result.errors.recentEnquiriesText).toBeDefined();
  });

  it("prevents outstanding balance > limit unless an explicit explanation is given", () => {
    const blocked = validateProfileInput({
      creditScoreText: "",
      creditCardLimitText: "50000",
      outstandingBalanceText: "55000",
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "1",
      discrepancyType: "none",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    });

    expect(blocked.valid).toBe(false);
    expect(blocked.errors.overLimitExplanation).toBeDefined();

    const allowed = validateProfileInput({
      creditScoreText: "",
      creditCardLimitText: "50000",
      outstandingBalanceText: "55000",
      overLimitExplanation: "Interest and late fee pushed balance over limit",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "1",
      discrepancyType: "none",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    });

    expect(allowed.valid).toBe(true);
    expect(allowed.profile?.creditScore).toBeUndefined();
    expect(allowed.profile?.overLimitExplanation).toContain("Interest");
  });
});

describe("LocalStorage workspace persistence", () => {
  it("handles empty storage cleanly", () => {
    const storage = createMemoryStorage();
    const loaded = loadWorkspaceState(storage);
    expect(loaded.error).toBeNull();
    expect(loaded.state.profile).toBeNull();
  });

  it("recovers safely from corrupted JSON or invalid stored values", () => {
    const corruptedStorage = createMemoryStorage({
      [STORAGE_KEY]: "{not-valid-json",
    });
    const loaded = loadWorkspaceState(corruptedStorage);
    expect(loaded.state.profile).toBeNull();
    expect(loaded.error).toBeTruthy();

    const invalidProfileStorage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        version: 1,
        profile: { creditCardLimitInr: -500 },
      }),
    });
    const loadedInvalid = loadWorkspaceState(invalidProfileStorage);
    expect(loadedInvalid.state.profile).toBeNull();
    expect(loadedInvalid.error).toBeTruthy();
  });

  it("saves, restores across refresh, and resets state cleanly", () => {
    const storage = createMemoryStorage();
    const state = {
      ...createInitialState(),
      profile: createRohanDemoProfile(),
      targetUtilisationPercent: 20,
    };

    const saveErr = saveWorkspaceState(state, storage);
    expect(saveErr).toBeNull();

    const reloaded = loadWorkspaceState(storage);
    expect(reloaded.error).toBeNull();
    expect(reloaded.state.profile?.id).toBe("demo-rohan");
    expect(reloaded.state.targetUtilisationPercent).toBe(20);

    const clearErr = clearWorkspaceState(storage);
    expect(clearErr).toBeNull();
    expect(loadWorkspaceState(storage).state.profile).toBeNull();
  });

  it("handles storage access exceptions without crashing", () => {
    const failingStorage: StorageBackend = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };

    const loaded = loadWorkspaceState(failingStorage);
    expect(loaded.state.profile).toBeNull();
    expect(loaded.error).toBeTruthy();

    expect(saveWorkspaceState(createInitialState(), failingStorage)).toBeTruthy();
    expect(clearWorkspaceState(failingStorage)).toBeTruthy();
  });
});
