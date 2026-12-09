import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: varchar("account_id", { length: 64 }).notNull(),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    passwordHash: text("password_hash"),
    pinHash: text("pin_hash"),
    phoneNumber: varchar("phone_number", { length: 24 }),
    active: boolean("active").notNull().default(true),
    credentialResetTokenHash: varchar("credential_reset_token_hash", { length: 64 }),
    credentialResetExpiresAt: timestamp("credential_reset_expires_at", { withTimezone: true }),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("users_account_id_unique").on(table.accountId),
    uniqueIndex("users_phone_number_unique").on(table.phoneNumber),
    uniqueIndex("users_credential_reset_token_hash_unique").on(table.credentialResetTokenHash),
  ],
);

export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    phoneNumber: varchar("phone_number", { length: 24 }).notNull(),
    address: text("address").notNull(),
    active: boolean("active").notNull().default(true),
    userId: uuid("user_id").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("members_phone_number_unique").on(table.phoneNumber),
    index("members_display_name_idx").on(table.displayName),
  ],
);

export const households = pgTable(
  "households",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id").notNull().references(() => members.id),
    address: text("address").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("households_member_id_idx").on(table.memberId)],
);

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerCode: varchar("customer_code", { length: 32 }).notNull(),
    memberId: uuid("member_id").notNull().references(() => members.id),
    householdId: uuid("household_id").notNull().references(() => households.id),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("customers_customer_code_unique").on(table.customerCode),
    uniqueIndex("customers_member_id_unique").on(table.memberId),
    uniqueIndex("customers_household_id_unique").on(table.householdId),
  ],
);

export const customerQrTokens = pgTable(
  "customer_qr_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    active: boolean("active").notNull().default(true),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("customer_qr_tokens_token_hash_unique").on(table.tokenHash),
    index("customer_qr_tokens_customer_active_idx").on(table.customerId, table.active),
  ],
);

export const customerQrScans = pgTable(
  "customer_qr_scans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").references(() => customers.id),
    officerId: uuid("officer_id").notNull().references(() => users.id),
    result: varchar("result", { length: 20 }).notNull(),
    scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("customer_qr_scans_customer_scanned_at_idx").on(table.customerId, table.scannedAt),
    index("customer_qr_scans_officer_scanned_at_idx").on(table.officerId, table.scannedAt),
  ],
);

export const pickupStatuses = pgTable(
  "pickup_statuses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [uniqueIndex("pickup_statuses_name_unique").on(table.name)],
);

export const pickups = pgTable(
  "pickups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    officerId: uuid("officer_id").notNull().references(() => users.id),
    statusId: uuid("status_id").notNull().references(() => pickupStatuses.id),
    customerCodeSnapshot: varchar("customer_code_snapshot", { length: 32 }).notNull(),
    memberNameSnapshot: varchar("member_name_snapshot", { length: 120 }).notNull(),
    addressSnapshot: text("address_snapshot").notNull(),
    statusNameSnapshot: varchar("status_name_snapshot", { length: 80 }).notNull(),
    note: text("note"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [
    uniqueIndex("pickups_idempotency_key_unique").on(table.idempotencyKey),
    index("pickups_officer_occurred_at_idx").on(table.officerId, table.occurredAt),
    index("pickups_customer_occurred_at_idx").on(table.customerId, table.occurredAt),
  ],
);

export const wasteTypes = pgTable(
  "waste_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    unit: varchar("unit", { length: 20 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [uniqueIndex("waste_types_name_unique").on(table.name)],
);

export const wasteTypeTariffs = pgTable(
  "waste_type_tariffs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    wasteTypeId: uuid("waste_type_id").notNull().references(() => wasteTypes.id),
    pricePerUnit: bigint("price_per_unit", { mode: "number" }).notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [
    index("waste_type_tariffs_active_idx").on(table.wasteTypeId, table.effectiveFrom),
  ],
);

export const collections = pgTable(
  "collections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    officerId: uuid("officer_id").notNull().references(() => users.id),
    totalContribution: bigint("total_contribution", { mode: "number" }).notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [
    uniqueIndex("collections_idempotency_key_unique").on(table.idempotencyKey),
    index("collections_customer_occurred_at_idx").on(table.customerId, table.occurredAt),
    index("collections_officer_occurred_at_idx").on(table.officerId, table.occurredAt),
  ],
);

export const collectionItems = pgTable(
  "collection_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collectionId: uuid("collection_id").notNull().references(() => collections.id),
    wasteTypeId: uuid("waste_type_id").notNull().references(() => wasteTypes.id),
    wasteNameSnapshot: varchar("waste_name_snapshot", { length: 80 }).notNull(),
    unitSnapshot: varchar("unit_snapshot", { length: 20 }).notNull(),
    quantity: numeric("quantity", { precision: 12, scale: 3 }).notNull(),
    pricePerUnitSnapshot: bigint("price_per_unit_snapshot", { mode: "number" }).notNull(),
    contribution: bigint("contribution", { mode: "number" }).notNull(),
  },
  (table) => [index("collection_items_collection_idx").on(table.collectionId)],
);

export const serviceTypes = pgTable(
  "service_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [uniqueIndex("service_types_name_unique").on(table.name)],
);

export const serviceTariffs = pgTable(
  "service_tariffs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    serviceTypeId: uuid("service_type_id").notNull().references(() => serviceTypes.id),
    amount: bigint("amount", { mode: "number" }).notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [index("service_tariffs_active_idx").on(table.serviceTypeId, table.effectiveFrom)],
);

export const billStatuses = pgTable(
  "bill_statuses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 40 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    uniqueIndex("bill_statuses_name_unique").on(table.name),
    uniqueIndex("bill_statuses_code_unique").on(table.code),
  ],
);

export const bills = pgTable(
  "bills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    serviceTypeId: uuid("service_type_id").notNull().references(() => serviceTypes.id),
    statusId: uuid("status_id").notNull().references(() => billStatuses.id),
    period: varchar("period", { length: 7 }).notNull(),
    dueDate: timestamp("due_date", { withTimezone: true }).notNull(),
    amountSnapshot: bigint("amount_snapshot", { mode: "number" }).notNull(),
    serviceNameSnapshot: varchar("service_name_snapshot", { length: 80 }).notNull(),
    statusNameSnapshot: varchar("status_name_snapshot", { length: 40 }).notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [
    uniqueIndex("bills_idempotency_key_unique").on(table.idempotencyKey),
    uniqueIndex("bills_customer_service_period_unique").on(table.customerId, table.serviceTypeId, table.period),
    index("bills_customer_created_at_idx").on(table.customerId, table.createdAt),
  ],
);

export const paymentStatuses = pgTable(
  "payment_statuses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 40 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    uniqueIndex("payment_statuses_name_unique").on(table.name),
    uniqueIndex("payment_statuses_code_unique").on(table.code),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    billId: uuid("bill_id").notNull().references(() => bills.id),
    method: varchar("method", { length: 12, enum: ["cash", "transfer"] }).notNull(),
    statusId: uuid("status_id").notNull().references(() => paymentStatuses.id),
    billStatusBeforePaymentId: uuid("bill_status_before_payment_id").notNull().references(() => billStatuses.id),
    billStatusBeforePaymentNameSnapshot: varchar("bill_status_before_payment_name_snapshot", { length: 40 }).notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    statusNameSnapshot: varchar("status_name_snapshot", { length: 40 }).notNull(),
    reference: varchar("reference", { length: 120 }),
    proofFileKey: varchar("proof_file_key", { length: 64 }),
    proofMimeType: varchar("proof_mime_type", { length: 40 }),
    reason: text("reason"),
    verifiedBy: uuid("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    cancelledBy: uuid("cancelled_by").references(() => users.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
  },
  (table) => [
    uniqueIndex("payments_idempotency_key_unique").on(table.idempotencyKey),
    uniqueIndex("payments_proof_file_key_unique").on(table.proofFileKey),
    index("payments_bill_created_at_idx").on(table.billId, table.createdAt),
    index("payments_status_created_at_idx").on(table.statusId, table.createdAt),
    check("payments_amount_positive", sql`${table.amount} > 0`),
  ],
);

export const registrations = pgTable(
  "registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    phoneNumber: varchar("phone_number", { length: 24 }).notNull(),
    address: text("address").notNull(),
    pinHash: text("pin_hash").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    reason: text("reason"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("registrations_idempotency_key_unique").on(table.idempotencyKey),
    index("registrations_status_created_at_idx").on(table.status, table.createdAt),
    uniqueIndex("registrations_pending_phone_unique")
      .on(table.phoneNumber)
      .where(sql`status = 'pending'`),
  ],
);

export const roles = pgTable(
  "roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [uniqueIndex("roles_name_unique").on(table.name)],
);

export const permissions = pgTable(
  "permissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 120 }).notNull(),
  },
  (table) => [uniqueIndex("permissions_name_unique").on(table.name)],
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [uniqueIndex("role_permissions_unique").on(table.roleId, table.permissionId)],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
  },
  (table) => [uniqueIndex("user_roles_unique").on(table.userId, table.roleId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id),
    action: varchar("action", { length: 120 }).notNull(),
    entityType: varchar("entity_type", { length: 120 }).notNull(),
    entityId: varchar("entity_id", { length: 120 }),
    beforeValue: jsonb("before_value"),
    afterValue: jsonb("after_value"),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("audit_logs_created_at_idx").on(table.createdAt),
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
  ],
);

export const auditExports = pgTable(
  "audit_exports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdBy: uuid("created_by").notNull().references(() => users.id),
    filters: jsonb("filters").notNull(),
    status: varchar("status", {
      length: 20,
      enum: ["queued", "processing", "completed", "failed"],
    }).notNull().default("queued"),
    fileKey: varchar("file_key", { length: 120 }),
    errorCode: varchar("error_code", { length: 60 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    index("audit_exports_created_by_created_at_idx").on(table.createdBy, table.createdAt),
    index("audit_exports_status_created_at_idx").on(table.status, table.createdAt),
  ],
);

export const settings = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    key: varchar("key", { length: 120 }).notNull(),
    value: jsonb("value").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: uuid("created_by").references(() => users.id),
  },
  (table) => [
    index("settings_key_effective_from_idx").on(table.key, table.effectiveFrom),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
    index("sessions_user_id_idx").on(table.userId),
  ],
);

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    identity: varchar("identity", { length: 120 }).notNull(),
    success: boolean("success").notNull(),
    ipAddress: varchar("ip_address", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("login_attempts_identity_created_at_idx").on(table.identity, table.createdAt)],
);
