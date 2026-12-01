import { trackSubscriptionDeliverySkipped } from "../clients/klaviyo.js";
import { query, queryOne, t, type SqlParam } from "../db/mysql.js";
import {
  FREQUENCIES,
  isValidFrequency,
  nextPaymentFrom,
} from "../engine/types.js";
import { getSubscriptionDiscounts } from "../engine/pricing.js";

export type SubscriptionRow = {
  id: number;
  user_id: number;
  status: string;
  product_id: number;
  variation_id: number;
  quantity: number;
  frequency: string;
  next_payment_at: string | Date;
  parent_order_id: number;
  last_order_id: number;
  last_payment_error: string | null;
  created_at: string | Date;
  cancelled_at: string | Date | null;
};

function iso(v: string | Date | null | undefined): string | null {
  if (v == null) return null;
  if (typeof v === "string") return v.includes("T") ? v : `${v.replace(" ", "T")}Z`;
  return v.toISOString();
}

export function toGraphqlSubscription(row: SubscriptionRow) {
  return {
    id: row.id,
    status: row.status,
    productId: row.product_id,
    variationId: row.variation_id,
    quantity: row.quantity,
    frequency: row.frequency,
    nextPaymentAt: iso(row.next_payment_at),
    parentOrderId: row.parent_order_id,
    lastOrderId: row.last_order_id,
    lastPaymentError: row.last_payment_error,
    createdAt: iso(row.created_at),
    cancelledAt: iso(row.cancelled_at),
  };
}

export async function getSubscriptionSettings() {
  const discounts = await getSubscriptionDiscounts();
  return {
    discounts: FREQUENCIES.map((frequency) => ({
      frequency,
      discountPercent: discounts[frequency] ?? 0,
    })),
  };
}

export async function listSubscriptions(userId: number, status?: string | null) {
  let sql = `SELECT * FROM ${t("mieland_subscriptions")} WHERE user_id = ?`;
  const params: SqlParam[] = [userId];
  if (status) {
    sql += ` AND status = ?`;
    params.push(status);
  }
  sql += ` ORDER BY id DESC`;
  const rows = await query<SubscriptionRow[]>(sql, params);
  return rows.map(toGraphqlSubscription);
}

export async function getSubscription(id: number, userId: number) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, userId],
  );
  return row ? toGraphqlSubscription(row) : null;
}

export async function updateSubscription(
  id: number,
  userId: number,
  input: { frequency?: string | null; quantity?: number | null },
) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!row) throw new Error("Subscription not found.");
  if (Number(row.user_id) !== userId) {
    throw new Error("You are not allowed to edit this subscription.");
  }
  if (!["active", "payment_failed", "paused"].includes(row.status)) {
    throw new Error("Only active subscriptions can be edited.");
  }

  const updates: string[] = [];
  const params: SqlParam[] = [];

  if (input.frequency != null) {
    if (!isValidFrequency(input.frequency)) throw new Error("Invalid frequency.");
    updates.push("frequency = ?");
    params.push(input.frequency);
    // Plan: recompute next_payment_at from current schedule when frequency changes
    const base =
      typeof row.next_payment_at === "string"
        ? row.next_payment_at
        : row.next_payment_at.toISOString().slice(0, 19).replace("T", " ");
    // Re-anchor from "now" so schedule reflects new cadence
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    void base;
    updates.push("next_payment_at = ?");
    params.push(nextPaymentFrom(now, input.frequency));
  }

  if (input.quantity != null) {
    if (input.quantity < 1) throw new Error("Quantity must be at least 1.");
    updates.push("quantity = ?");
    params.push(input.quantity);
  }

  if (!updates.length) throw new Error("No changes provided.");
  updates.push("updated_at = UTC_TIMESTAMP()");
  params.push(id, userId);

  await query(
    `UPDATE ${t("mieland_subscriptions")} SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`,
    params,
  );

  return getSubscription(id, userId);
}

export async function cancelSubscription(id: number, userId: number) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!row) throw new Error("Subscription not found.");
  if (Number(row.user_id) !== userId) {
    throw new Error("You are not allowed to cancel this subscription.");
  }
  await query(
    `UPDATE ${t("mieland_subscriptions")}
     SET status = 'cancelled', cancelled_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
     WHERE id = ? AND user_id = ?`,
    [id, userId],
  );
  return getSubscription(id, userId);
}

/**
 * After parent order payment, bind WC payment token to new hy_mieland_subscriptions rows.
 * WordPress creates rows on payment_complete; this is best-effort when rows already exist.
 */
/**
 * Roll back subscription rows created when a $0 parent order should not have completed.
 */
export async function cancelSubscriptionsForParentOrder(args: {
  parentOrderId: number;
  userId?: number | null;
}): Promise<number> {
  const params: SqlParam[] = [args.parentOrderId];
  let sql = `UPDATE ${t("mieland_subscriptions")}
     SET status = 'cancelled', cancelled_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
     WHERE parent_order_id = ?`;
  if (args.userId != null) {
    sql += ` AND user_id = ?`;
    params.push(args.userId);
  }
  const header = await query<{ affectedRows: number }>(sql, params);
  return Number(
    (header as unknown as { affectedRows?: number }).affectedRows ?? 0,
  );
}

export async function linkSubscriptionPaymentForParentOrder(args: {
  parentOrderId: number;
  userId: number;
  wcPaymentTokenId: number;
  paymentMethod: string;
}): Promise<number> {
  const header = await query<{ affectedRows: number }>(
    `UPDATE ${t("mieland_subscriptions")}
     SET payment_token_id = ?, payment_method = ?, updated_at = UTC_TIMESTAMP()
     WHERE parent_order_id = ? AND user_id = ?`,
    [
      args.wcPaymentTokenId,
      args.paymentMethod,
      args.parentOrderId,
      args.userId,
    ],
  );
  return Number(
    (header as unknown as { affectedRows?: number }).affectedRows ?? 0,
  );
}

export async function pauseSubscription(id: number, userId: number) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!row) throw new Error("Subscription not found.");
  if (Number(row.user_id) !== userId) {
    throw new Error("You are not allowed to pause this subscription.");
  }
  if (!["active", "payment_failed"].includes(row.status)) {
    throw new Error("Only active subscriptions can be paused.");
  }
  await query(
    `UPDATE ${t("mieland_subscriptions")}
     SET status = 'paused', updated_at = UTC_TIMESTAMP()
     WHERE id = ? AND user_id = ?`,
    [id, userId],
  );
  return getSubscription(id, userId);
}

const SKIP_CUTOFF_MS = 24 * 60 * 60 * 1000;

export function subscriptionNextPaymentMysql(
  nextPaymentAt: SubscriptionRow["next_payment_at"],
): string {
  if (typeof nextPaymentAt === "string") {
    return nextPaymentAt.includes("T")
      ? nextPaymentAt.slice(0, 19).replace("T", " ")
      : nextPaymentAt;
  }
  return nextPaymentAt.toISOString().slice(0, 19).replace("T", " ");
}

function parseNextPaymentMs(nextPaymentAt: SubscriptionRow["next_payment_at"]): number {
  const mysql = subscriptionNextPaymentMysql(nextPaymentAt);
  const parsed = Date.parse(
    mysql.includes("T") ? mysql : `${mysql.replace(" ", "T")}Z`,
  );
  return Number.isFinite(parsed) ? parsed : Date.now();
}

/**
 * Validates skip-delivery preconditions and returns the current and next schedule.
 * Exported for unit tests.
 */
export function validateSkipSubscriptionDelivery(
  row: SubscriptionRow | null,
  userId: number,
  now: Date = new Date(),
): { currentNextPaymentAt: string; nextNextPaymentAt: string } {
  if (!row) throw new Error("Subscription not found.");
  if (Number(row.user_id) !== userId) {
    throw new Error("You are not allowed to skip this subscription.");
  }
  if (row.status !== "active") {
    throw new Error("Only active subscriptions can skip delivery.");
  }

  const currentNextPaymentAt = subscriptionNextPaymentMysql(row.next_payment_at);
  const nextPaymentMs = parseNextPaymentMs(row.next_payment_at);
  if (nextPaymentMs - now.getTime() < SKIP_CUTOFF_MS) {
    throw new Error("Too close to your next delivery to skip");
  }

  const nextNextPaymentAt = nextPaymentFrom(currentNextPaymentAt, row.frequency);
  return { currentNextPaymentAt, nextNextPaymentAt };
}

export async function skipSubscriptionDelivery(id: number, userId: number) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
    [id],
  );
  const { currentNextPaymentAt, nextNextPaymentAt } = validateSkipSubscriptionDelivery(
    row,
    userId,
  );

  const header = await query<{ affectedRows: number }>(
    `UPDATE ${t("mieland_subscriptions")}
     SET next_payment_at = ?, updated_at = UTC_TIMESTAMP()
     WHERE id = ? AND user_id = ? AND status = 'active' AND next_payment_at = ?`,
    [nextNextPaymentAt, id, userId, currentNextPaymentAt],
  );
  const affectedRows = Number(
    (header as unknown as { affectedRows?: number }).affectedRows ?? 0,
  );

  if (affectedRows === 0) {
    const latest = await queryOne<SubscriptionRow>(
      `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
      [id],
    );
    validateSkipSubscriptionDelivery(latest, userId);
    const latestNext = latest
      ? subscriptionNextPaymentMysql(latest.next_payment_at)
      : null;
    if (latest && latestNext !== currentNextPaymentAt) {
      throw new Error(
        "Your subscription schedule was updated. Please try again.",
      );
    }
    throw new Error("Unable to skip delivery. Please try again.");
  }

  if (!row) {
    throw new Error("Subscription not found.");
  }

  void trackSubscriptionDeliverySkipped({
    subscriptionId: id,
    userId,
    productId: row.product_id,
    variationId: row.variation_id,
    frequency: row.frequency,
    previousNextDeliveryDate: currentNextPaymentAt,
    newNextDeliveryDate: nextNextPaymentAt,
  });

  return getSubscription(id, userId);
}

export async function resumeSubscription(id: number, userId: number) {
  const row = await queryOne<SubscriptionRow>(
    `SELECT * FROM ${t("mieland_subscriptions")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!row) throw new Error("Subscription not found.");
  if (Number(row.user_id) !== userId) {
    throw new Error("You are not allowed to resume this subscription.");
  }
  if (row.status !== "paused") {
    throw new Error("Only paused subscriptions can be resumed.");
  }
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");
  const nextPayment = nextPaymentFrom(now, row.frequency);
  await query(
    `UPDATE ${t("mieland_subscriptions")}
     SET status = 'active', next_payment_at = ?, updated_at = UTC_TIMESTAMP()
     WHERE id = ? AND user_id = ?`,
    [nextPayment, id, userId],
  );
  return getSubscription(id, userId);
}
