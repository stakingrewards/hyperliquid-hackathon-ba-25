/**
 * Safe Transaction Service API Client
 * 
 * This service handles creating and managing Safe multisig transaction proposals
 * using the Safe Transaction Service REST API.
 * 
 * Documentation: https://docs.safe.global/safe-core-aa-sdk/transaction-service
 */

import { encodeFunctionData, type Abi, getAddress, keccak256, encodeAbiParameters, parseAbiParameters, createPublicClient, http, defineChain } from "viem";
import Safe from "@safe-global/protocol-kit";

export interface SafeTransaction {
  to: string;
  value: string;
  data: string;
  operation?: 0 | 1; // 0 = CALL, 1 = DELEGATE_CALL
  safeTxGas?: number;
  baseGas?: number;
  gasPrice?: string;
  gasToken?: string;
  refundReceiver?: string;
  nonce?: number;
}

export interface SafeTransactionRequest {
  safe: string; // Safe wallet address
  to: string;
  value: string;
  data: string;
  operation?: 0 | 1;
  safeTxGas?: number;
  baseGas?: number;
  gasPrice?: string;
  gasToken?: string;
  refundReceiver?: string;
  nonce?: number;
  sender?: string; // Address creating the proposal
  signature?: string; // Optional signature if signing immediately
  origin?: string; // Optional origin metadata
  contractTransactionHash?: string; // Hash of the transaction (computed by Safe contract)
}

export interface SafeTransactionResponse {
  safeTxHash: string;
  txHash?: string | null;
  executedAt?: string | null;
  txStatus: "AWAITING_CONFIRMATIONS" | "AWAITING_EXECUTION" | "CANCELLED" | "FAILED" | "SUCCESS";
  txData?: {
    to: string;
    value: string;
    data: string;
    operation: number;
    safeTxGas: number;
    baseGas: number;
    gasPrice: string;
    gasToken: string;
    refundReceiver: string;
    nonce: number;
  };
  txType?: string;
  detailedExecutionInfo?: {
    type: string;
    submittedAt: number;
    nonce: number;
    safeTxGas: string;
    baseGas: string;
    gasPrice: string;
    gasToken: string;
    refundReceiver: string;
    safeTxHash: string;
    executor?: string;
    isExecuted: boolean;
    isSuccessful?: boolean;
    ethGasPrice?: string;
    gasUsed?: string;
    fee?: string;
    origin?: string;
    dataDecoded?: any;
    confirmationsRequired: number;
    confirmations?: Array<{
      owner: string;
      submissionDate: string;
      transactionHash?: string | null;
      signature: string;
      signatureType?: string;
    }>;
    trusted: boolean;
    signatures?: string;
  };
  executionDate?: string | null;
}

export interface SafeServiceConfig {
  baseUrl: string; // Safe Transaction Service base URL
  chainId: number; // Chain ID for the network
}

/**
 * Get Safe Transaction Service URL based on chain ID
 */
export function getSafeServiceUrl(chainId: number): string {
  // Mainnet and testnet Safe Transaction Service URLs
  const services: Record<number, string> = {
    1: "https://safe-transaction-mainnet.safe.global", // Ethereum Mainnet
    5: "https://safe-transaction-goerli.safe.global", // Goerli
    10: "https://safe-transaction-optimism.safe.global", // Optimism
    56: "https://safe-transaction-bsc.safe.global", // BSC
    100: "https://safe-transaction-gnosis-chain.safe.global", // Gnosis Chain
    137: "https://safe-transaction-polygon.safe.global", // Polygon
    8453: "https://safe-transaction-base.safe.global", // Base
    42161: "https://safe-transaction-arbitrum.safe.global", // Arbitrum
    999: "https://safe-transaction-hyperevm.safe.global", // HyperEVM (may need custom URL)
  };

  return services[chainId] || `https://safe-transaction.safe.global`;
}

export class SafeApiService {
  private baseUrl: string;
  private chainId: number;

  constructor(config: SafeServiceConfig) {
    this.baseUrl = config.baseUrl;
    this.chainId = config.chainId;
  }

  /**
   * Create a new Safe transaction proposal
   */
  async createTransaction(
    safeAddress: string,
    transaction: SafeTransaction,
    options?: {
      sender?: string;
      origin?: string;
    }
  ): Promise<SafeTransactionResponse> {
    // Checksum all addresses
    const checksummedSafeAddress = getAddress(safeAddress);
    const checksummedToAddress = getAddress(transaction.to);
    const checksummedSender = options?.sender ? getAddress(options.sender) : undefined;
    const checksummedGasToken = transaction.gasToken 
      ? getAddress(transaction.gasToken)
      : "0x0000000000000000000000000000000000000000";
    const checksummedRefundReceiver = transaction.refundReceiver
      ? getAddress(transaction.refundReceiver)
      : "0x0000000000000000000000000000000000000000";

    // Fetch Safe info to get current nonce if not provided
    let nonce = transaction.nonce;
    if (nonce === undefined) {
      const safeInfo = await this.getSafeInfo(checksummedSafeAddress);
      nonce = safeInfo.nonce;
    }

    // Compute contractTransactionHash using Safe SDK
    const contractTransactionHash = await this.computeContractTransactionHashWithSDK(
      checksummedSafeAddress,
      {
        to: checksummedToAddress,
        value: transaction.value || "0",
        data: transaction.data,
        operation: transaction.operation ?? 0,
        safeTxGas: transaction.safeTxGas ?? 0,
        baseGas: transaction.baseGas ?? 0,
        gasPrice: transaction.gasPrice || "0",
        gasToken: checksummedGasToken,
        refundReceiver: checksummedRefundReceiver,
        nonce: nonce,
      }
    );

    const url = `${this.baseUrl}/api/v1/safes/${checksummedSafeAddress}/multisig-transactions/`;

    const payload: SafeTransactionRequest = {
      safe: checksummedSafeAddress,
      to: checksummedToAddress,
      value: transaction.value || "0",
      data: transaction.data,
      operation: transaction.operation ?? 0,
      safeTxGas: transaction.safeTxGas ?? 0,
      baseGas: transaction.baseGas ?? 0,
      gasPrice: transaction.gasPrice || "0",
      gasToken: checksummedGasToken,
      refundReceiver: checksummedRefundReceiver,
      nonce: nonce,
      sender: checksummedSender,
      origin: options?.origin,
      contractTransactionHash: contractTransactionHash,
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to create Safe transaction: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    return response.json();
  }

  /**
   * Create multiple transactions as a batch (multisend)
   */
  async createBatchTransaction(
    safeAddress: string,
    transactions: SafeTransaction[],
    options?: {
      sender?: string;
      origin?: string;
    }
  ): Promise<SafeTransactionResponse> {
    // For batch transactions, we need to use a multisend contract
    // This is a simplified version - you may need to deploy/use a multisend contract
    // For now, we'll create them as separate proposals or use a multisend pattern
    
    // TODO: Implement multisend contract integration if needed
    // For now, creating the first transaction as a proposal
    if (transactions.length === 0) {
      throw new Error("No transactions provided");
    }

    // If only one transaction, create it directly
    if (transactions.length === 1) {
      return this.createTransaction(safeAddress, transactions[0], options);
    }

    // For multiple transactions, we'd need to encode them into a single multisend call
    // This requires a multisend contract address
    throw new Error("Batch transactions require multisend contract integration");
  }

  /**
   * Get transaction details by safeTxHash
   */
  async getTransaction(safeTxHash: string): Promise<SafeTransactionResponse> {
    const url = `${this.baseUrl}/api/v1/multisig-transactions/${safeTxHash}/`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to get Safe transaction: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    return response.json();
  }

  /**
   * Get all pending transactions for a Safe
   */
  async getPendingTransactions(safeAddress: string): Promise<SafeTransactionResponse[]> {
    const checksummedSafeAddress = getAddress(safeAddress);
    const url = `${this.baseUrl}/api/v1/safes/${checksummedSafeAddress}/multisig-transactions/?executed=false`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to get pending transactions: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    const data = await response.json();
    return data.results || [];
  }

  /**
   * Get Safe info (owners, threshold, etc.)
   */
  async getSafeInfo(safeAddress: string): Promise<{
    address: string;
    nonce: number;
    threshold: number;
    owners: string[];
    masterCopy: string;
    fallbackHandler: string;
    guard: string;
    version: string;
  }> {
    const checksummedSafeAddress = getAddress(safeAddress);
    const url = `${this.baseUrl}/api/v1/safes/${checksummedSafeAddress}/`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to get Safe info: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    return response.json();
  }

  /**
   * Get RPC URL for a given chain ID
   */
  private getRpcUrl(chainId: number): string {
    // Default public RPC URLs - can be overridden with environment variables
    const rpcUrls: Record<number, string> = {
      1: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || "https://eth.llamarpc.com",
      5: process.env.NEXT_PUBLIC_GOERLI_RPC_URL || "https://goerli.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161",
      10: process.env.NEXT_PUBLIC_OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
      56: process.env.NEXT_PUBLIC_BSC_RPC_URL || "https://bsc-dataseed.binance.org",
      100: process.env.NEXT_PUBLIC_GNOSIS_RPC_URL || "https://rpc.gnosischain.com",
      137: process.env.NEXT_PUBLIC_POLYGON_RPC_URL || "https://polygon-rpc.com",
      8453: process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://mainnet.base.org",
      42161: process.env.NEXT_PUBLIC_ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
      84532: process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
      999: process.env.NEXT_PUBLIC_HYPEREVM_RPC_URL || "https://rpc.hyperliquid.xyz/evm",
    };

    return rpcUrls[chainId] || `https://rpc.ankr.com/eth`;
  }

  /**
   * Compute the contractTransactionHash using Safe SDK
   * This ensures the hash matches what Safe expects
   */
  private async computeContractTransactionHashWithSDK(
    safeAddress: string,
    transaction: {
      to: string;
      value: string;
      data: string;
      operation: number;
      safeTxGas: number;
      baseGas: number;
      gasPrice: string;
      gasToken: string;
      refundReceiver: string;
      nonce: number;
    }
  ): Promise<string> {
    try {
      // Get RPC URL for the chain
      const rpcUrl = this.getRpcUrl(this.chainId);

      // Initialize Safe SDK (v6 API accepts RPC URL as string or Eip1193Provider)
      // Pass the RPC URL directly as a string
      const safeSdk = await Safe.init({
        provider: rpcUrl,
        safeAddress: safeAddress as `0x${string}`,
      });

      // Create Safe transaction
      // Safe SDK v6 expects transactions array and options separately
      const safeTransaction = await safeSdk.createTransaction({
        transactions: [
          {
            to: transaction.to as `0x${string}`,
            value: transaction.value,
            data: transaction.data as `0x${string}`,
            operation: transaction.operation as 0 | 1,
          },
        ],
        options: {
          safeTxGas: transaction.safeTxGas.toString(),
          baseGas: transaction.baseGas.toString(),
          gasPrice: transaction.gasPrice,
          gasToken: transaction.gasToken as `0x${string}`,
          refundReceiver: transaction.refundReceiver as `0x${string}`,
          nonce: transaction.nonce,
        },
      });

      // Get the transaction hash
      const safeTxHash = await safeSdk.getTransactionHash(safeTransaction);
      
      return safeTxHash;
    } catch (error) {
      console.error("Error computing contractTransactionHash with Safe SDK:", error);
      throw new Error(
        `Failed to compute contractTransactionHash: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get Safe UI URL for viewing/approving a transaction
   */
  getSafeTransactionUrl(safeAddress: string, safeTxHash: string): string {
    // Safe UI URL pattern: https://app.safe.global/transactions/tx?safe={chain}:{address}&id={safeTxHash}
    const checksummedSafeAddress = getAddress(safeAddress);
    const chainName = this.getChainName(this.chainId);
    return `https://app.safe.global/transactions/tx?safe=${chainName}:${checksummedSafeAddress}&id=${safeTxHash}`;
  }

  /**
   * Convert chain ID to Safe UI chain name
   */
  private getChainName(chainId: number): string {
    const chainMap: Record<number, string> = {
      1: "eth",
      5: "gor",
      10: "oeth",
      56: "bnb",
      100: "gno",
      137: "matic",
      8453: "base",
      42161: "arb1",
      999: "hyperevm", // May need to verify this
    };

    return chainMap[chainId] || `chain-${chainId}`;
  }
}

/**
 * Helper function to create a Safe transaction from contract call data
 */
export function createSafeTransactionFromCall(
  to: string,
  data: string,
  value: bigint = BigInt(0)
): SafeTransaction {
  return {
    to: getAddress(to), // Checksum the address
    value: value.toString(),
    data,
    operation: 0, // CALL
  };
}

/**
 * Helper function to encode ERC20 approve call for Safe transaction
 */
export function encodeApproveCall(
  tokenAddress: string,
  spenderAddress: string,
  amount: bigint
): string {
  const approveAbi: Abi = [
    {
      name: "approve",
      type: "function",
      stateMutability: "nonpayable",
      inputs: [
        { name: "spender", type: "address" },
        { name: "amount", type: "uint256" },
      ],
      outputs: [{ name: "", type: "bool" }],
    },
  ];

  // Checksum addresses before encoding
  const checksummedSpender = getAddress(spenderAddress);

  return encodeFunctionData({
    abi: approveAbi,
    functionName: "approve",
    args: [checksummedSpender as `0x${string}`, amount],
  });
}

/**
 * Helper function to encode distribution contract call for Safe transaction
 */
export function encodeDistributionCall(
  contractAddress: string,
  distributionType: "equal" | "weighted",
  amounts: bigint[],
  recipients: string[],
  tokenAddress: string
): string {
  const distributionAbi: Abi = [
    {
      name: distributionType === "equal" ? "distribute" : "distribute_weighted",
      type: "function",
      stateMutability: "nonpayable",
      inputs:
        distributionType === "equal"
          ? [
              { name: "amount", type: "uint256" },
              { name: "recipients", type: "address[]" },
              { name: "token", type: "address" },
            ]
          : [
              { name: "amounts", type: "uint256[]" },
              { name: "recipients", type: "address[]" },
              { name: "token", type: "address" },
            ],
      outputs: [],
    },
  ];

  // Checksum addresses before encoding
  const checksummedRecipients = recipients.map(addr => getAddress(addr)) as `0x${string}`[];
  const checksummedTokenAddress = getAddress(tokenAddress);

  return encodeFunctionData({
    abi: distributionAbi,
    functionName: distributionType === "equal" ? "distribute" : "distribute_weighted",
    args:
      distributionType === "equal"
        ? [amounts[0], checksummedRecipients, checksummedTokenAddress]
        : [amounts, checksummedRecipients, checksummedTokenAddress],
  });
}

