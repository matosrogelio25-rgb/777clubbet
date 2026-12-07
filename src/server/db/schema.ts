import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  decimal,
} from 'drizzle-orm/mysql-core';

// ── BetterAuth tables ──────────────────────────────────────────────────────
export const user = mysqlTable('user', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 255 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').default(false),
  image: text('image'),
  isAdmin: boolean('is_admin').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const session = mysqlTable('session', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const account = mysqlTable('account', {
  id: varchar('id', { length: 36 }).primaryKey(),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 255 }).notNull(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: varchar('password', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const verification = mysqlTable('verification', {
  id: varchar('id', { length: 36 }).primaryKey(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Wallet ─────────────────────────────────────────────────────────────────
export const wallet = mysqlTable('wallet', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  balance: decimal('balance', { precision: 18, scale: 2 }).notNull().default('0.00'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// type: 'deposit' | 'withdrawal' | 'bonus' | 'referral_bonus'
// method: 'usdt' | 'binance' | 'paypal' | 'applepay' | 'system'
// status: 'pending' | 'completed' | 'failed' | 'rejected'
export const transaction = mysqlTable('transaction', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 32 }).notNull(),
  method: varchar('method', { length: 32 }),
  amount: decimal('amount', { precision: 18, scale: 2 }).notNull(),
  status: varchar('status', { length: 16 }).notNull().default('pending'),
  reference: varchar('reference', { length: 255 }),
  // Idempotency key — prevents duplicate submissions from the same client request
  idempotencyKey: varchar('idempotency_key', { length: 64 }),
  // Provider-side reference (e.g. USDT txid, Binance order id)
  providerRef: varchar('provider_ref', { length: 255 }),
  // Admin who approved/rejected (null = not yet actioned)
  reviewedBy: varchar('reviewed_by', { length: 36 }),
  reviewedAt: timestamp('reviewed_at'),
  reviewNote: text('review_note'),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Payment Methods ────────────────────────────────────────────────────────
// Operator-configured payment channels. Each row = one provider.
// status: 'pending_setup' | 'active' | 'inactive'
// provider: 'usdt' | 'binance' | 'paypal' | 'applepay'
export const paymentMethod = mysqlTable('payment_method', {
  id: int('id').primaryKey().autoincrement(),
  provider: varchar('provider', { length: 32 }).notNull().unique(),
  label: varchar('label', { length: 64 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('pending_setup'),
  // Operator config stored as JSON (wallet address, merchant ID, etc.)
  // NEVER contains secret keys — those live in environment secrets only
  config: text('config'),
  minDeposit: decimal('min_deposit', { precision: 18, scale: 2 }).notNull().default('20.00'),
  minWithdrawal: decimal('min_withdrawal', { precision: 18, scale: 2 }).notNull().default('20.00'),
  maxDeposit: decimal('max_deposit', { precision: 18, scale: 2 }),
  maxWithdrawal: decimal('max_withdrawal', { precision: 18, scale: 2 }),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Game Sessions ──────────────────────────────────────────────────────────
// Each row = one game session (open → close).
// transactionId format: GB-YYYY-NNNNNN (e.g. GB-2026-000001)
// status: 'active' | 'completed' | 'abandoned'
export const gameSession = mysqlTable('game_session', {
  id: int('id').primaryKey().autoincrement(),
  // Human-readable unique transaction ID: GB-YYYY-NNNNNN
  transactionId: varchar('transaction_id', { length: 32 }).notNull().unique(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  gameId: varchar('game_id', { length: 64 }).notNull(),
  gameTitle: varchar('game_title', { length: 128 }).notNull(),
  provider: varchar('provider', { length: 16 }).notNull(),
  // Coins wagered (sent into the game)
  coinsUsed: decimal('coins_used', { precision: 18, scale: 2 }).notNull().default('0.00'),
  // Coins returned (winnings from the game)
  coinsReceived: decimal('coins_received', { precision: 18, scale: 2 }).notNull().default('0.00'),
  // Net = coinsReceived - coinsUsed (positive = win, negative = loss)
  coinsNet: decimal('coins_net', { precision: 18, scale: 2 }).notNull().default('0.00'),
  // Balance snapshot at session open
  balanceBefore: decimal('balance_before', { precision: 18, scale: 2 }).notNull().default('0.00'),
  // Balance snapshot at session close
  balanceAfter: decimal('balance_after', { precision: 18, scale: 2 }),
  // 'demo' or 'real'
  mode: varchar('mode', { length: 8 }).notNull().default('demo'),
  status: varchar('status', { length: 16 }).notNull().default('active'),
  startedAt: timestamp('started_at').defaultNow(),
  endedAt: timestamp('ended_at'),
  // IP / user-agent for fraud detection
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
});

// ── Gift Tokens ───────────────────────────────────────────────────────────
// Admin-generated promo codes. code format: GOLD-XXXX-XXXX
// status: 'active' | 'inactive'
export const giftToken = mysqlTable('gift_token', {
  id: int('id').primaryKey().autoincrement(),
  code: varchar('code', { length: 32 }).notNull().unique(),
  coinsAmount: decimal('coins_amount', { precision: 18, scale: 2 }).notNull(),
  expiresAt: timestamp('expires_at'),
  maxRedemptions: int('max_redemptions').notNull().default(1),
  redemptionCount: int('redemption_count').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  campaignLabel: varchar('campaign_label', { length: 128 }),
  createdBy: varchar('created_by', { length: 36 }).references(() => user.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// One row per redemption. Unique (tokenId, userId) prevents double-redeem.
export const tokenRedemption = mysqlTable('token_redemption', {
  id: int('id').primaryKey().autoincrement(),
  transactionId: varchar('transaction_id', { length: 32 }).notNull().unique(),
  tokenId: int('token_id').notNull().references(() => giftToken.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 36 }).notNull().references(() => user.id, { onDelete: 'cascade' }),
  coinAmount: decimal('coin_amount', { precision: 18, scale: 2 }).notNull(),
  balanceBefore: decimal('balance_before', { precision: 18, scale: 2 }).notNull(),
  balanceAfter: decimal('balance_after', { precision: 18, scale: 2 }).notNull(),
  status: varchar('status', { length: 16 }).notNull().default('completed'),
  redeemedAt: timestamp('redeemed_at').defaultNow(),
});

// ── Referrals ──────────────────────────────────────────────────────────────
export const referral = mysqlTable('referral', {
  id: int('id').primaryKey().autoincrement(),
  referrerId: varchar('referrer_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  referredId: varchar('referred_id', { length: 36 })
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  bonusPaid: boolean('bonus_paid').default(false),
  bonusAmount: decimal('bonus_amount', { precision: 18, scale: 2 }).default('25.00'),
  createdAt: timestamp('created_at').defaultNow(),
});
