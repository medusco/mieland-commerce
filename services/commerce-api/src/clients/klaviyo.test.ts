import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { resetConfigCache } from "../config.js";
import {
  buildSubscriptionDeliverySkippedEvent,
  trackSubscriptionDeliverySkipped,
} from "./klaviyo.js";

const sampleProps = {
  subscriptionId: 5,
  userId: 9,
  productId: 100,
  variationId: 0,
  frequency: "monthly",
  previousNextDeliveryDate: "2025-06-15 10:00:00",
  newNextDeliveryDate: "2025-07-15 10:00:00",
};

describe("buildSubscriptionDeliverySkippedEvent", () => {
  it("builds the Subscription Delivery Skipped metric payload", () => {
    const body = buildSubscriptionDeliverySkippedEvent(
      sampleProps,
      "customer@example.com",
    );
    assert.equal(
      body.data.attributes.metric.data.attributes.name,
      "Subscription Delivery Skipped",
    );
    assert.equal(body.data.attributes.properties.subscription_id, 5);
    assert.equal(body.data.attributes.properties.frequency, "monthly");
    assert.equal(
      body.data.attributes.properties.previous_next_delivery_date,
      "2025-06-15 10:00:00",
    );
    assert.equal(
      body.data.attributes.properties.new_next_delivery_date,
      "2025-07-15 10:00:00",
    );
    assert.deepEqual(body.data.attributes.properties.products, [
      { productId: 100, variationId: 0 },
    ]);
    assert.equal(
      body.data.attributes.profile.data.attributes.email,
      "customer@example.com",
    );
  });
});

describe("trackSubscriptionDeliverySkipped", () => {
  afterEach(() => {
    resetConfigCache();
    mock.reset();
    delete process.env.KLAVIYO_API_KEY;
  });

  it("does not throw when Klaviyo is not configured", async () => {
    resetConfigCache();
    await assert.doesNotReject(() =>
      trackSubscriptionDeliverySkipped(sampleProps),
    );
  });
});