"use client";

import toast from "react-hot-toast";  
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import currency from "currency.js";
import { useAccount } from "wagmi";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import DistributionFileUpload from "@/components/modules/distribution/DistributionFileUpload";
import DistributionTable from "@/components/modules/distribution/DistributionTable";
import {
  IDistributionData,
  IDistributionState,
  IDistributionInfo,
  DistributionType,
} from "@/types/distribution";
import DistributionSelector from "@/components/modules/distribution/DistributionSelector";

import {
  tryCatch,
  createEmptyRow,
  getContractAddress,
  getSupportedTokens,
  calculateTotalDistributionAmount,
} from "@/lib/utills";

import {
  // snsAddressValidation,
  validateDistributionAmounts,
  checkDistributionDataValidity,
  validateIndividualDistributions,
} from "@/validations/distribution";
import { ErrorWithCode } from "@/types";
// import { useStarkNameResolver } from "@/hooks/useStarkNameResolver";
import { createDistributionAction, createSafeProposalAction } from "@/app/actions/distributionActions";
import DistributionConfirmationModal from "@/components/modules/distribution/DistributionConfirmationModal";
import DistributionSuccessModal from "@/components/modules/distribution/DistributionSuccessModal";
import { fetchProtocolFee } from "@/lib/api";
import { fetchTokenPrices } from "@/services/apiServices";
import { EIP_7702_CHAINS } from "@/lib/constant";
import { resendDistributionPayload } from "@/store/distributionEntity";
import { DistributionAttributes } from "@/types/distribution";

const DistributePage = () => {
  const { address, chain } = useAccount();
  // const { data: callReceipts, isSuccess, isError } = useWaitForCallsStatus({
  //   id: bundle?.id,
  //   pollingInterval: 1000,
  // });
  // console.log("callReceipts", callReceipts);
  const chainNames = ["base", "ethereum", "bnb smart chain", "arbitrum", "lisk"];
  const chainName = chain?.name?.toLowerCase() || "";
  const isEip7702Chain = (EIP_7702_CHAINS as readonly string[]).includes(chainName);
  console.log("chainName", chainName);

  const router = useRouter();
  const isMainNet = chainNames.includes(chainName);
  const network = isMainNet ? "mainnet" : "testnet";
  const SUPPORTED_TOKENS = getSupportedTokens(network, chainName);
  console.log("SUPPORTED_TOKENS", SUPPORTED_TOKENS);

  const supportedTokens = useMemo(() => Object.values(SUPPORTED_TOKENS).map((token) => ({
    label: token.symbol,
    value: token.symbol,
  })), [SUPPORTED_TOKENS]);

  const [distributionInfo, setDistributionInfo] = useState<IDistributionInfo>({
    amount: 0,
    type: "equal",
    showLabel: false,
    equalAmountType: "amount_per_address",
    selectedToken: supportedTokens[0]?.value || "USDC", // Default to USDC or first available token
  });

  const [distributionState, setDistributionState] =
    useState<IDistributionState>({
      recipientCount: 0,
      protocolFeePercentage: 0,
      currentState: "request-confirmation",
    });

  const [distributionData, setDistributionData] = useState<IDistributionData[]>(
    [createEmptyRow()]
  );

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedDistribution, setCompletedDistribution] = useState<DistributionAttributes | null>(null);

  // Prefill from resend payload if available
  useEffect(() => {
    const payload = resendDistributionPayload.get();
    if (!payload) return;

    // Map token by symbol if available in current chain/token list
    const tokenSymbol = payload.token_symbol || supportedTokens[0]?.value || "USDC";
    const tokenExistsOnChain = supportedTokens.some((t) => t.value.toLowerCase() === tokenSymbol.toLowerCase());
    const selectedTokenSymbol = tokenExistsOnChain ? tokenSymbol : (supportedTokens[0]?.value || "USDC");

    // Determine type and equalAmountType
    const type = (payload.distribution_type?.toLowerCase() as IDistributionInfo["type"]) || "equal";
    const recipients = payload.metadata?.recipients || payload.recipients || [];
    const hasAnyLabel = recipients.some((r) => !!r.label);

    setDistributionInfo((prev) => ({
      ...prev,
      type,
      showLabel: hasAnyLabel,
      equalAmountType: type === "equal" ? "amount_per_address" : prev.equalAmountType,
      selectedToken: selectedTokenSymbol,
      amount: type === "equal" ? Number(recipients?.[0]?.amount ?? 0) : 0,
    }));

    // Populate rows
    const rows: IDistributionData[] = (recipients.length ? recipients : []).map((r) =>
      createEmptyRow({
        id: "", // will be replaced by createEmptyRow
        address: r.address,
        amount: String(r.amount ?? ""),
        label: r.label ?? "",
      })
    );

    setDistributionData(rows.length ? rows : [createEmptyRow()]);

    // Clear payload after applying
    resendDistributionPayload.set(null);
  }, [supportedTokens]);

  // const { queueStarkNameResolution } =
  //   useStarkNameResolver(setDistributionData);

  // Calculate total amount including protocol fee
  const selectedToken = SUPPORTED_TOKENS[distributionInfo.selectedToken] || {
    symbol: "USDC",
    address: "0x0000000000000000000000000000000000000000",
    decimals: 6,
  };

  // Derive current contract address and supported tokens based on network
  const CONTRACT_ADDRESS = getContractAddress();

  const handleDistribution = async () => {
    try {
      setDistributionState((prev) => ({
        ...prev,
        currentState: "initiate-distribution",
      }));

      // Create updated distribution data for calculations
      let updatedDistributionData = distributionData;

      const { success: dataValiditySuccess, message: dataValidityMessage } =
        checkDistributionDataValidity(
          updatedDistributionData,
          distributionInfo
        );

      if (!dataValiditySuccess) throw new Error(dataValidityMessage);

      const isAmountPerAddressDistribution =
        distributionInfo.type === "equal" &&
        distributionInfo.equalAmountType === "amount_per_address";

      if (isAmountPerAddressDistribution) {
        updatedDistributionData = distributionData.map((data) => ({
          ...data,
          amount: String(distributionInfo.amount),
        }));

        // Update state for UI
        setDistributionData(updatedDistributionData);
      }

      // Check for unresolved SNS addresses before validation

      // const { success, message } = snsAddressValidation(
      //   updatedDistributionData,
      //   queueStarkNameResolution,
      //   isMainNet
      // );

      // if (!success) throw new Error(message!);

      const {
        success: equalDistributionSuccess,
        message: equalDistributionMessage,
      } = await validateDistributionAmounts({
        distributionInfo,
        distributionData: updatedDistributionData,
      });

      if (!equalDistributionSuccess) {
        throw new Error(equalDistributionMessage!);
      }

      // Now validate individual distributions after ensuring no SNS addresses
      const {
        success: individualValidationSuccess,
        message: individualValidationMessage,
      } = validateIndividualDistributions(updatedDistributionData);

      if (!individualValidationSuccess) {
        throw new Error(individualValidationMessage!);
      }

      // const {
      //   message: protocolFeeMessage,
      //   success: protocolFeeSuccess,
      //   data: protocolFeePercentage,
      // } = await fetchProtocolFee({
      //   account,
      //   contractAddress: CONTRACT_ADDRESS,
      // });

      // if (!protocolFeeSuccess) {
      //   throw new Error(protocolFeeMessage);
      // }

      const {
        // message: protocolFeeMessage,
        // success: protocolFeeSuccess,
        data: protocolFeePercentage,
      } = await fetchProtocolFee(isMainNet ? "mainnet" : "testnet", "Starknet");

      console.log("protocolFeePercentage", protocolFeePercentage);

      // const protocolFeePercentage = 2500;

      const { totalAmountString, amounts, protocolFee, totalAmount } =
        calculateTotalDistributionAmount(
          updatedDistributionData,
          selectedToken,
          protocolFeePercentage
        );

      setDistributionState((prev) => ({
        ...prev,
        totalAmount,
        protocolFee,
        currentState: "request-confirmed",
        distributionAmountsBigInt: amounts,
        displayableAmount: totalAmountString,
        recipientCount: updatedDistributionData.length,
        protocolFeePercentage: protocolFeePercentage!,
      }));
    } catch (error) {
      if ((error as ErrorWithCode)?.code === "INVALID_ARGUMENT") {
        toast.error("Invalid amount — please provide a valid amount");
      } else if ((error as ErrorWithCode)?.message) {
        toast.error((error as ErrorWithCode)?.message);
      } else {
        toast.error("Something went wrong, please refresh.");
      }

      setDistributionState((prev) => ({
        ...prev,
        currentState: "request-confirmation",
      }));

      return;
    }
  };

  const handleModalConfirmation = async () => {
    try {
      setDistributionState((prev) => ({
        ...prev,
        currentState: "process-started",
      }));

      toast.loading("Creating Safe proposal...", {
        duration: Number.POSITIVE_INFINITY,
      });

      const recipients = distributionData.map(
        (dist) => dist.address as `0x${string}`
      );

      const {
        protocolFee,
        totalAmount,
        distributionAmountsBigInt: amounts,
      } = {
        ...distributionState,
      };

      const totalAmountWithFee = totalAmount! + protocolFee!;

      // Get chain ID
      const chainId = chain?.id;
      if (!chainId) {
        throw new Error("Chain ID not available. Please connect your wallet.");
      }

      const baseAmount = distributionData
        .reduce((sum, dist) => {
          return sum + Number.parseFloat(dist.amount);
        }, 0)
        .toString();

      const { data: tokenPrices } = await tryCatch(
        fetchTokenPrices(["starknet", "ethereum"])
      );

      let usdRate =
      selectedToken.symbol === "STRK"
        ? tokenPrices?.["starknet"]?.usd ?? 1
        : selectedToken.symbol === "ETH"
        ? tokenPrices?.["ethereum"]?.usd ?? 1
        : 1;

      const totalBaseAmount = currency(baseAmount, {
        precision: 6,
      });

      usdRate = currency(usdRate ?? 0, {
        precision: 6,
      }).value;

      const totalUsdAmount = totalBaseAmount.multiply(usdRate).toString();

      // Create distribution record first (with pending status)
      const distribution = {
        status: "pending", // Keep lowercase to match database enum
        user_address: address!,
        total_amount: baseAmount,
        total_usd_amount: totalUsdAmount,
        token_symbol: selectedToken.symbol,
        token_address: selectedToken.address,
        token_decimals: selectedToken.decimals,
        total_recipients: distributionData.length,
        chain_name: chain?.name || "",
        usd_rate: usdRate?.toString(),
        network: isMainNet ? "mainnet" : "testnet", // Keep lowercase to match database enum
        distribution_type: distributionInfo.type, // Keep lowercase to match database enum
        fee_amount: (Number(distributionState.protocolFee || BigInt(0)) / Math.pow(10, selectedToken.decimals)).toString(),
        metadata: {
          recipients: distributionData.map((d) => ({
            address: d.address!,
            amount: d.amount!,
            ...(distributionInfo.showLabel && d.label
              ? { label: d.label }
              : {}),
          })),
        },
      };

      console.log("Creating distribution record...", distribution);

      const { error: createError, success: createSuccess, data: createdDistribution } = await tryCatch(
        createDistributionAction(distribution)
      );

      if (!createSuccess || !createdDistribution) {
        throw new Error(createError?.message || "Failed to create distribution record");
      }

      toast.dismiss();
      toast.loading("Creating Safe multisig proposal...", {
        duration: Number.POSITIVE_INFINITY,
      });

      // Create Safe proposal
      const { error: proposalError, success: proposalSuccess, data: proposalData } = await tryCatch(
        createSafeProposalAction(
          createdDistribution.id,
          chainId,
          {
            tokenAddress: selectedToken.address,
            contractAddress: CONTRACT_ADDRESS,
            distributionType: distributionInfo.type,
            amounts: amounts!,
            recipients: recipients as string[],
            totalAmountWithFee: totalAmountWithFee,
            senderAddress: address!,
          }
        )
      );

      if (!proposalSuccess || !proposalData) {
        throw new Error(proposalError?.message || "Failed to create Safe proposal");
      }

      setDistributionData([createEmptyRow()]);

      if (distributionInfo.type === "equal") {
        setDistributionInfo((prev) => ({
          ...prev,
          amount: 0,
        }));
      }

      toast.dismiss();
      toast.success("Safe proposal created successfully!");

      // Create distribution object for success modal with proposal info
      const distributionForModal: DistributionAttributes = {
        ...createdDistribution,
        safe_address: proposalData.distribution.safe_address || null,
        safe_tx_hash: proposalData.distribution.safe_tx_hash || null,
        proposal_status: proposalData.distribution.proposal_status || null,
        safe_transaction_url: proposalData.distribution.safe_transaction_url || null,
      };

      // Set completed distribution and show success modal
      setCompletedDistribution(distributionForModal);
      setShowSuccessModal(true);
    } catch (error) {
      if (error instanceof Error) {
        toast.dismiss();
        toast.error(error.message);
      } else {
        toast.dismiss();
        toast.error("Failed to create proposal, please try again.");
      }
    } finally {
      setDistributionState((prev) => ({
        ...prev,
        currentState: "process-completed",
      }));
    }
  };

  const handleModalClose = () => {
    setDistributionState((prev) => ({
      ...prev,
      currentState: "process-completed",
    }));
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    setCompletedDistribution(null);
    router.push(`/history`);
  };

  const handleViewHistory = () => {
    setShowSuccessModal(false);
    setCompletedDistribution(null);
    router.push(`/history`);
  };

  const disableDistributionBtn =
    !!address ||
    ["process-started", "initiate-distribution"].includes(
      distributionState.currentState
    );

  return (
    <DashboardLayout
      title="Create Distribution"
      className="flex flex-col gap-y-6 h-full"
    >
      <DistributionSelector
        supportedTokens={supportedTokens}
        distributionType={distributionInfo}
        distributionData={distributionData}
        setDistributionType={setDistributionInfo}
        setDistributionData={setDistributionData}
      />
      <DistributionFileUpload
        distributionType={distributionInfo}
        setDistributionData={setDistributionData}
      />
      <DistributionTable
        isConnected={disableDistributionBtn}
        distributionType={distributionInfo}
        distributionData={distributionData}
        handleDistribution={handleDistribution}
        setDistributionData={setDistributionData}
      />
      <DistributionConfirmationModal
        isOpen={distributionState.currentState === "request-confirmed"}
        onClose={handleModalClose}
        onConfirm={handleModalConfirmation}
        distributionState={{
          ...distributionState,
          selectedToken: selectedToken["symbol"],
        }}
      />
      
      {completedDistribution && (
        <DistributionSuccessModal
          isOpen={showSuccessModal}
          onClose={handleSuccessModalClose}
          onViewHistory={handleViewHistory}
          distribution={completedDistribution}
        />
      )}
    </DashboardLayout>
  );
};

export default DistributePage;