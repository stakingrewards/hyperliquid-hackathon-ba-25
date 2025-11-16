import { z } from "zod";

import {
  distributionStatus,
  distributionType,
  supportedNetwork,
} from "@/lib/constant";

export const recipientDataSchema = z.object({
  address: z.string(),
  amount: z.string(),
});

export const distributionQuerySchema = z
  .object({
    limit: z.string().transform(Number),
    status: z.enum(distributionStatus),
    page: z.string().transform(Number),
    user_address: z.string(),
  })
  .partial();

export const createDistributionSchema = z.object({
  user_address: z.string(),
  token_address: z.string(),
  token_symbol: z.string(),
  token_decimals: z.number(),
  total_amount: z.string(),
  fee_amount: z.string(),
  usd_rate: z.string(),
  total_usd_amount: z.string(),
  chain_name: z.string(),
  transaction_hash: z.string().optional(),
  total_recipients: z.number(),
  status: z.enum(distributionStatus), // Keep lowercase to match database enum
  distribution_type: z.enum(distributionType), // Keep lowercase to match database enum
  block_number: z.number().optional(),
  block_timestamp: z.date().optional(),
  network: z.enum(supportedNetwork), // Keep lowercase to match database enum
  metadata: z
    .object({
      recipients: z.array(recipientDataSchema),
    })
    .nullable()
    .optional(),
});

export const updateDistributionSchema = z
  .object({
    block_timestamp: z.date(),
    transaction_hash: z.string(),
    block_number: z.union([z.number(), z.bigint()]),
    status: z.enum(distributionStatus), // Keep lowercase to match database enum
    // Safe proposal fields
    safe_address: z.string().optional(),
    safe_tx_hash: z.string().optional(),
    proposal_status: z.string().optional(),
    safe_transaction_url: z.string().optional(),
  })
  .partial();
