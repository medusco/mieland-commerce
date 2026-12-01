import { loadConfig } from "../config.js";
import { queryOne, t } from "../db/mysql.js";
import { logJson } from "../utils/index.js";

export type SubscriptionDeliverySkippedProps = {
  subscriptionId: number;
  userId: number;
  productId: number;
  variationId: number;
  frequency: string;
  previousNextDeliveryDate: string;
  newNextDeliveryDate: string;
};

type UserEmailRow = { user_email: string };

/** Builds the Klaviyo Events API body (exported for tests). */
export function buildSubscriptionDeliverySkippedEvent(
  props: SubscriptionDeliverySkippedProps,
  email: string,
) {
  const products: Array<{ productId: number; variationId: number }> = [
    { productId: props.productId, variationId: props.variationId },
  ];

  return {
    data: {
      type: "event",
      attributes: {
        metric: {
          data: {
            type: "metric",
            attributes: { name: "Subscription Delivery Skipped" },
          },
        },
        profile: {
          data: {
            type: "profile",
            attributes: { email },
          },
        },
        properties: {
          subscription_id: props.subscriptionId,
          products,
          frequency: props.frequency,
          previous_next_delivery_date: props.previousNextDeliveryDate,
          new_next_delivery_date: props.newNextDeliveryDate,
        },
        time: new Date().toISOString(),
      },
    },
  };
}

async function profileEmailForUser(userId: number): Promise<string | null> {
  const row = await queryOne<UserEmailRow>(
    `SELECT user_email FROM ${t("users")} WHERE ID = ? LIMIT 1`,
    [userId],
  );
  const email = row?.user_email?.trim();
  return email || null;
}

/**
 * Server-side Klaviyo metric for skipped subscription delivery.
 * Failures are logged and never thrown to callers.
 */
export async function trackSubscriptionDeliverySkipped(
  props: SubscriptionDeliverySkippedProps,
): Promise<void> {
  const apiKey = loadConfig().KLAVIYO_API_KEY;
  if (!apiKey) return;

  const email = await profileEmailForUser(props.userId);
  if (!email) {
    logJson("warn", {
      msg: "klaviyo_skip_subscription_no_email",
      subscriptionId: props.subscriptionId,
      userId: props.userId,
    });
    return;
  }

  const body = buildSubscriptionDeliverySkippedEvent(props, email);

  try {
    const res = await fetch("https://a.klaviyo.com/api/events/", {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        revision: "2024-02-15",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      logJson("warn", {
        msg: "klaviyo_skip_subscription_failed",
        status: res.status,
        subscriptionId: props.subscriptionId,
        detail: text.slice(0, 500),
      });
    }
  } catch (err) {
    logJson("warn", {
      msg: "klaviyo_skip_subscription_error",
      subscriptionId: props.subscriptionId,
      err: err instanceof Error ? err.message : String(err),
    });
  }
}