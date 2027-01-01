import { expect, test } from "vitest";
import {
  PLAN_LIMITS,
  PlanType,
  resolveEffectivePlan,
  type PlanFields,
} from "./subscription";

const now = new Date("2026-06-15T00:00:00Z");
const past = new Date("2026-06-14T00:00:00Z");
const future = new Date("2026-06-16T00:00:00Z");

const trial: PlanFields = {
  plan: "PRO",
  subscriptionStatus: "ACTIVE",
  trialEndDate: future,
  subscriptionId: null,
  currentPeriodEnd: null,
};
const paid: PlanFields = {
  ...trial,
  trialEndDate: past,
  subscriptionId: "sub",
  currentPeriodEnd: future,
};

test.each<[string, PlanFields, PlanType]>([
  ["free user", { ...trial, plan: "FREE" }, PlanType.FREE],
  ["active trial", trial, PlanType.PRO],
  ["expired trial", { ...trial, trialEndDate: past }, PlanType.FREE],
  ["paid after the trial ended", paid, PlanType.PRO],
  [
    "cancelled, inside the paid period",
    { ...paid, subscriptionStatus: "CANCELLED" },
    PlanType.PRO,
  ],
  [
    "cancelled, after the paid period",
    { ...paid, subscriptionStatus: "CANCELLED", currentPeriodEnd: past },
    PlanType.FREE,
  ],
  [
    "on hold, after the paid period",
    { ...paid, subscriptionStatus: "ON_HOLD", currentPeriodEnd: past },
    PlanType.FREE,
  ],
  [
    "expired subscription",
    { ...paid, subscriptionStatus: "EXPIRED" },
    PlanType.FREE,
  ],
])("%s", (_name, user, plan) => {
  expect(resolveEffectivePlan(user, now)).toBe(plan);
});

test("only paid plans include AI features and custom branding", () => {
  const paidFeatures = (plan: PlanType) => {
    const limits = PLAN_LIMITS[plan];
    return [
      limits.aiSpamDetection,
      limits.aiSentimentAnalysis,
      limits.customBranding,
    ];
  };
  expect(paidFeatures(PlanType.FREE)).toEqual([false, false, false]);
  expect(paidFeatures(PlanType.PRO)).toEqual([true, true, true]);
  expect(paidFeatures(PlanType.ENTERPRISE)).toEqual([true, true, true]);
});
