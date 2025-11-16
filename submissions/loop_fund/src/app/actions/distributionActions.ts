"use server";

import { z } from "zod";

import {
  updateDistributionSchema,
  createDistributionSchema,
} from "@/policies/distribution";
import { tryCatch } from "@/lib/utills";

import { supportedTokenSymbol, SAFE_TRANSACTION_SERVICE_URLS, SAFE_WALLET_ADDRESS } from "@/lib/constant";
import { ITransactionDataPoint } from "@/types/dashboard";
import { DistributionService } from "@/services/distributionService";
import { IHistoryQueryParams } from "@/types/history";
import { SafeApiService, createSafeTransactionFromCall, encodeApproveCall, encodeDistributionCall } from "@/services/safeApiService";

export async function createDistributionAction(
  data: z.infer<typeof createDistributionSchema>
) {
  // Directly call your service function
  const distribution = await DistributionService.createDistribution(data);

  return distribution;
}

export async function updateDistributionAction(
  distributionId: string,
  data: z.infer<typeof updateDistributionSchema>
) {
  if (!distributionId) {
    throw new Error("Distribution ID is required");
  }

  // Validate params using zod
  const validatedData = updateDistributionSchema.parse(data);

  // You can optionally validate `data` shape here or inside the service

  return DistributionService.updateDistribution(distributionId, validatedData);
}

export async function getCardStatsAction(user_address: string) {
  if (!user_address) throw new Error("User address is required");

  const { data: totalAmountData, error: totalAmountError } = await tryCatch(
    DistributionService.getTotalAmountWithChange(user_address)
  );

  const { data: totalDistributionsData, error: totalDistributionsError } =
    await tryCatch(
      DistributionService.getTotalDistributionsWithChange(user_address)
    );

  const { data: totalFundedAddressesData, error: totalFundedAddressesError } =
    await tryCatch(
      DistributionService.getTotalFundedAddressesWithChange(user_address)
    );

  return {
    totalAmount: totalAmountError ? 0 : totalAmountData?.currentAmount ?? 0,
    totalAmountPercentageChange: totalAmountError
      ? 0
      : totalAmountData?.percentageChange ?? 0,
    totalDistributions: totalDistributionsError
      ? 0
      : totalDistributionsData?.currentDistributions ?? 0,
    totalDistributionsPercentageChange: totalDistributionsError
      ? 0
      : totalDistributionsData?.percentageChange ?? 0,
    totalFundedAddresses: totalFundedAddressesError
      ? 0
      : totalFundedAddressesData?.currentAddresses ?? 0,
    totalFundedAddressesPercentageChange: totalFundedAddressesError
      ? 0
      : totalFundedAddressesData?.percentageChange ?? 0,
  };
}

export async function getChartDataAction(user_address: string, date?: number) {
  if (!user_address) throw new Error("User address is required");

  const distributions = await DistributionService.getChartData(
    user_address,
    date
  );

  // Initialize data for all months
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const groupedData = monthNames.reduce((acc, month) => {
    acc[month] = {
      time: month,
      USDT: 0,
      STRK: 0,
      USDC: 0,
      ETH: 0,
    };
    return acc;
  }, {} as Record<string, ITransactionDataPoint>);

  // Group data by month and token
  distributions.forEach((curr) => {
    const date = new Date(curr.created_at);
    const month = monthNames[date.getMonth()];
    const token = curr.token_symbol as (typeof supportedTokenSymbol)[number];
    const amount = Number(curr.total_amount);

    groupedData[month][token] += amount;
  });

  // Convert to array (already sorted by month order)
  const chartData = Object.values(groupedData);

  return chartData;
}

export async function getDistributionsAction(params: IHistoryQueryParams) {
  if (!params?.user_address) throw new Error("User address is required");

  const { data, error } = await tryCatch(
    DistributionService.getAllDistributions(params)
  );

  return {
    data: error ? { distributions: [], total: 0 } : data,
    error: error ? error.message : null,
  };
}

/**
 * Create a Safe multisig proposal for a distribution
 */
export async function createSafeProposalAction(
  distributionId: string,
  chainId: number,
  options: {
    tokenAddress: string;
    contractAddress: string;
    distributionType: "equal" | "weighted";
    amounts: bigint[];
    recipients: string[];
    totalAmountWithFee: bigint;
    senderAddress?: string;
  }
) {
  if (!distributionId) {
    throw new Error("Distribution ID is required");
  }

  if (!SAFE_WALLET_ADDRESS) {
    throw new Error("Safe wallet address not configured. Please set NEXT_PUBLIC_SAFE_WALLET_ADDRESS");
  }

  const safeServiceUrl = SAFE_TRANSACTION_SERVICE_URLS[chainId];
  if (!safeServiceUrl) {
    if (chainId === 999) {
      throw new Error(
        `HyperEVM (chain ID 999) is not natively supported by Safe Transaction Service. ` +
        `Please set NEXT_PUBLIC_SAFE_SERVICE_URL to point to a custom Safe Transaction Service instance, ` +
        `or consider using Hyperliquid's native multisig (HyperCore) or an alternative solution like Onchainden.`
      );
    }
    throw new Error(`Safe Transaction Service not configured for chain ID ${chainId}`);
  }

  const safeApi = new SafeApiService({
    baseUrl: safeServiceUrl,
    chainId,
  });

  try {
    // Create approve transaction
    const approveData = encodeApproveCall(
      options.tokenAddress,
      options.contractAddress,
      options.totalAmountWithFee
    );

    const approveTx = createSafeTransactionFromCall(
      options.tokenAddress,
      approveData,
      BigInt(0)
    );

    // Create distribution transaction
    const distributionData = encodeDistributionCall(
      options.contractAddress,
      options.distributionType,
      options.amounts,
      options.recipients,
      options.tokenAddress
    );

    const distributionTx = createSafeTransactionFromCall(
      options.contractAddress,
      distributionData,
      BigInt(0)
    );

    // For now, we'll create the distribution transaction as the proposal
    // In a production setup, you might want to use a multisend contract to batch these
    const proposal = await safeApi.createTransaction(
      SAFE_WALLET_ADDRESS,
      distributionTx,
      {
        sender: options.senderAddress,
        origin: `LoopDrops Distribution #${distributionId}`,
      }
    );

    // Get Safe UI URL
    const safeTransactionUrl = safeApi.getSafeTransactionUrl(
      SAFE_WALLET_ADDRESS,
      proposal.safeTxHash
    );

    // Update distribution with proposal info
    const updatedDistribution = await DistributionService.updateDistribution(
      distributionId,
      {
        safe_address: SAFE_WALLET_ADDRESS,
        safe_tx_hash: proposal.safeTxHash,
        proposal_status: proposal.txStatus.toLowerCase().replace(/-/g, "_"),
        safe_transaction_url: safeTransactionUrl,
      }
    );

    return {
      success: true,
      distribution: updatedDistribution,
      proposal: {
        safeTxHash: proposal.safeTxHash,
        txStatus: proposal.txStatus,
        safeTransactionUrl,
      },
    };
  } catch (error) {
    console.error("Error creating Safe proposal:", error);
    throw new Error(
      `Failed to create Safe proposal: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Check proposal status and update distribution
 */
export async function checkProposalStatusAction(
  distributionId: string,
  safeTxHash: string,
  chainId: number
) {
  if (!distributionId || !safeTxHash) {
    throw new Error("Distribution ID and Safe transaction hash are required");
  }

  const safeServiceUrl = SAFE_TRANSACTION_SERVICE_URLS[chainId];
  if (!safeServiceUrl) {
    if (chainId === 999) {
      throw new Error(
        `HyperEVM (chain ID 999) is not natively supported by Safe Transaction Service. ` +
        `Please set NEXT_PUBLIC_SAFE_SERVICE_URL to point to a custom Safe Transaction Service instance, ` +
        `or consider using Hyperliquid's native multisig (HyperCore) or an alternative solution like Onchainden.`
      );
    }
    throw new Error(`Safe Transaction Service not configured for chain ID ${chainId}`);
  }

  const safeApi = new SafeApiService({
    baseUrl: safeServiceUrl,
    chainId,
  });

  try {
    const proposal = await safeApi.getTransaction(safeTxHash);

    // Map Safe status to our proposal status
    const proposalStatus = proposal.txStatus.toLowerCase().replace(/-/g, "_");

    // Update distribution with latest status
    const updateData: z.infer<typeof updateDistributionSchema> = {
      proposal_status: proposalStatus,
    };

    // If executed, update transaction hash and status
    if (proposal.txStatus === "SUCCESS" && proposal.txHash) {
      updateData.transaction_hash = proposal.txHash;
      updateData.status = "completed"; // Keep lowercase to match database enum
      if (proposal.executionDate) {
        updateData.block_timestamp = new Date(proposal.executionDate);
      }
    } else if (proposal.txStatus === "FAILED") {
      updateData.status = "failed"; // Keep lowercase to match database enum
    }

    const updatedDistribution = await DistributionService.updateDistribution(
      distributionId,
      updateData
    );

    return {
      success: true,
      distribution: updatedDistribution,
      proposal: {
        safeTxHash: proposal.safeTxHash,
        txStatus: proposal.txStatus,
        txHash: proposal.txHash,
        executedAt: proposal.executedAt,
      },
    };
  } catch (error) {
    console.error("Error checking proposal status:", error);
    throw new Error(
      `Failed to check proposal status: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
