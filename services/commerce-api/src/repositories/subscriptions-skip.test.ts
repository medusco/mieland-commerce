import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { SubscriptionRow } from "./subscriptions.js";
import {
  subscriptionNextPaymentMysql,
  validateSkipSubscriptionDelivery,
} from "./subscriptions.js";

function baseRow(overrides: Partial<SubscriptionRow> = {}): SubscriptionRow {
  return {
    id: 42,
    user_id: 7,
    status: "active",
    product_id: 100,
    variation_id: 101,
    quantity: 1,
    frequency: "monthly",
    next_payment_at: "2025-06-15 10:00:00",
    parent_order_id: 1,
    last_order_id: 2,
    last_payment_error: null,
    created_at: "2025-01-01 00:00:00",
    cancelled_at: null,
    ...overrides,
  };
}

describe("validateSkipSubscriptionDelivery", () => {
  it("advances next payment by one billing period from the stored value", () => {
    const row = baseRow({ next_payment_at: "2025-06-15 10:00:00", frequency: "monthly" });
    const { currentNextPaymentAt, nextNextPaymentAt } = validateSkipSubscriptionDelivery(
      row,
      7,
      new Date("2025-06-01T00:00:00Z"),
    );
    assert.equal(currentNextPaymentAt, "2025-06-15 10:00:00");
    assert.equal(nextNextPaymentAt, "2025-07-15 10:00:00");
  });

  it("rejects when within 24 hours of next delivery", () => {
    const nextAt = new Date("2026-01-10T12:00:00Z");
    const now = new Date("2026-01-10T00:00:00Z");
    const row = baseRow({ next_payment_at: nextAt });
    assert.throws(
      () => validateSkipSubscriptionDelivery(row, 7, now),
      (err: Error) => err.message === "Too close to your next delivery to skip",
    );
  });

  it("rejects non-active subscriptions", () => {
    const row = baseRow({ status: "paused" });
    assert.throws(
      () => validateSkipSubscriptionDelivery(row, 7, new Date("2025-06-01T00:00:00Z")),
      (err: Error) => err.message === "Only active subscriptions can skip delivery.",
    );
  });

  it("rejects the wrong customer", () => {
    const row = baseRow();
    assert.throws(
      () => validateSkipSubscriptionDelivery(row, 999, new Date("2025-06-01T00:00:00Z")),
      (err: Error) => err.message === "You are not allowed to skip this subscription.",
    );
  });

  it("rejects when subscription is missing", () => {
    assert.throws(
      () => validateSkipSubscriptionDelivery(null, 7, new Date("2025-06-01T00:00:00Z")),
      (err: Error) => err.message === "Subscription not found.",
    );
  });
});

describe("subscriptionNextPaymentMysql", () => {
  it("normalizes Date values to MySQL UTC format", () => {
    const d = new Date("2025-08-20T15:30:00.000Z");
    assert.equal(subscriptionNextPaymentMysql(d), "2025-08-20 15:30:00");
  });
});