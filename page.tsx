'use client'

import { useState, useEffect } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import {
  CONTRACTS,
  POSITION_MANAGER_ABI,
  ERC20_ABI,
} from '../../lib/contracts'

export default function ShortPage() {
  const { authenticated, login } = usePrivy()
  const { wallets } = useWallets()
  const [mounted, setMounted] = useState(false)
  const address = wallets[0]?.address as `0x${string}` | undefined

  const [collateralAmount, setCollateralAmount] = useState('')
  const [borrowAmount, setBorrowAmount] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  // Read user's position
  const { data: positionData, refetch: refetchPosition } = useReadContract({
    address: CONTRACTS.positionManager,
    abi: POSITION_MANAGER_ABI,
    functionName: 'getPosition',
    args: address ? [address] : undefined,
  })

  // Read USDH balance
  const { data: usdhBalance } = useReadContract({
    address: CONTRACTS.usdh,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  // Read USDH allowance for opening
  const { data: usdhAllowance, refetch: refetchUsdhAllowance } = useReadContract({
    address: CONTRACTS.usdh,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACTS.collateralManager] : undefined,
  })

  // Read HYPE balance
  const { data: hypeBalance } = useReadContract({
    address: CONTRACTS.whype,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  // Read HYPE allowance for closing
  const { data: hypeAllowance, refetch: refetchHypeAllowance } = useReadContract({
    address: CONTRACTS.whype,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACTS.positionManager] : undefined,
  })

  // Approve USDH
  const { writeContract: approveUsdh, data: approveUsdhHash } = useWriteContract()
  const { isLoading: isApprovingUsdh, isSuccess: approveUsdhSuccess } = useWaitForTransactionReceipt({
    hash: approveUsdhHash,
  })

  // Approve HYPE
  const { writeContract: approveHype, data: approveHypeHash } = useWriteContract()
  const { isLoading: isApprovingHype, isSuccess: approveHypeSuccess } = useWaitForTransactionReceipt({
    hash: approveHypeHash,
  })

  // Open Position
  const { writeContract: openPos, data: openHash } = useWriteContract()
  const { isLoading: isOpening, isSuccess: openSuccess } = useWaitForTransactionReceipt({
    hash: openHash,
  })

  // Close Position
  const { writeContract: closePos, data: closeHash } = useWriteContract()
  const { isLoading: isClosing, isSuccess: closeSuccess } = useWaitForTransactionReceipt({
    hash: closeHash,
  })

  // Refetch allowances after approval
  useEffect(() => {
    if (approveUsdhSuccess) {
      refetchUsdhAllowance()
    }
  }, [approveUsdhSuccess, refetchUsdhAllowance])

  useEffect(() => {
    if (approveHypeSuccess) {
      refetchHypeAllowance()
    }
  }, [approveHypeSuccess, refetchHypeAllowance])

  // Refetch position after opening/closing
  useEffect(() => {
    if (openSuccess || closeSuccess) {
      refetchPosition()
    }
  }, [openSuccess, closeSuccess, refetchPosition])

  const handleApproveUsdh = async () => {
    if (!collateralAmount) return
    approveUsdh({
      address: CONTRACTS.usdh,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [CONTRACTS.collateralManager, parseUnits(collateralAmount, 6)],
    })
  }

  const handleApproveHype = async (amount: bigint) => {
    approveHype({
      address: CONTRACTS.whype,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [CONTRACTS.lendingVault, amount],
    })
  }

  const handleOpenPosition = async () => {
    if (!collateralAmount || !borrowAmount) return
    openPos({
      address: CONTRACTS.positionManager,
      abi: POSITION_MANAGER_ABI,
      functionName: 'openPosition',
      args: [parseUnits(collateralAmount, 6), parseUnits(borrowAmount, 18)],
    })
  }

  const handleClosePosition = async () => {
    closePos({
      address: CONTRACTS.positionManager,
      abi: POSITION_MANAGER_ABI,
      functionName: 'closePosition',
      args: [],
    })
  }

  if (!mounted) {
    return <div className="p-8">Loading...</div>
  }

  if (!authenticated) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Short HYPE Protocol</h1>
        <p className="mb-4">Login to start shorting HYPE on Hyperliquid testnet</p>
        <button
          onClick={login}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
        >
          Login to Continue
        </button>
      </div>
    )
  }

  const position = positionData as [bigint, bigint, boolean, bigint] | undefined
  const hasPosition = position?.[2] // active boolean

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Short HYPE</h1>

      {/* Account Info */}
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <p className="text-sm text-gray-600">Connected: {address}</p>
        <p className="text-sm text-gray-600">
          USDH Balance: {usdhBalance ? formatUnits(usdhBalance as bigint, 6) : '0'}
        </p>
        <p className="text-sm text-gray-600">
          HYPE Balance: {hypeBalance ? formatUnits(hypeBalance as bigint, 18) : '0'}
        </p>
      </div>

      {/* Current Position */}
      {hasPosition && (
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
          <h2 className="font-bold mb-2 text-lg">🔓 Active Short Position</h2>
          <div className="space-y-1 mb-4">
            <p>Collateral: {formatUnits(position[0], 6)} USDH</p>
            <p>Borrowed: {formatUnits(position[1], 18)} HYPE</p>
            <p>Health Factor: {(Number(position[3]) / 10000).toFixed(2)}x</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3 rounded mb-4 text-sm">
            <p>💡 To close: You need {formatUnits(position[1], 18)} HYPE to repay the loan</p>
            <p>💡 Current HYPE: {hypeBalance ? formatUnits(hypeBalance as bigint, 18) : '0'}</p>
            <p>💡 Step 1: Approve HYPE, Step 2: Close Position</p>
          </div>

          {/* ALWAYS show approve HYPE button */}
          <button
            onClick={() => handleApproveHype(position[1])}
            disabled={isApprovingHype}
            className="w-full bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 disabled:bg-gray-400 mb-2"
          >
            {isApprovingHype ? 'Approving HYPE...' : '1. Approve HYPE for Repayment'}
          </button>

          {approveHypeSuccess && (
            <div className="bg-green-50 border border-green-200 p-2 rounded text-sm text-green-700 mb-2">
              ✅ HYPE Approved! Now click "Close Position"
            </div>
          )}

          {/* Close Position button */}
          <button
            onClick={handleClosePosition}
            disabled={isClosing}
            className="w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:bg-gray-400"
          >
            {isClosing ? 'Closing Position...' : '2. Close Position'}
          </button>

          {closeSuccess && (
            <div className="bg-green-50 border border-green-200 p-2 rounded text-sm text-green-700 mt-2">
              ✅ Position Closed Successfully!
            </div>
          )}
        </div>
      )}

      {/* Open Position Form */}
      {!hasPosition && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Collateral Amount (USDH)
            </label>
            <input
              type="number"
              value={collateralAmount}
              onChange={(e) => setCollateralAmount(e.target.value)}
              className="w-full border rounded p-2"
              placeholder="100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Borrow Amount (HYPE)
            </label>
            <input
              type="number"
              value={borrowAmount}
              onChange={(e) => setBorrowAmount(e.target.value)}
              className="w-full border rounded p-2"
              placeholder="1"
            />
          </div>

          <div className="bg-blue-50 p-3 rounded text-sm">
            <p>💡 Fixed Oracle Price: HYPE = $70, USDH = $1</p>
            <p>💡 Max LTV: 70%</p>
            <p>💡 Step 1: Approve USDH, Step 2: Open Position</p>
          </div>

          {/* Approve USDH button */}
          <button
            onClick={handleApproveUsdh}
            disabled={isApprovingUsdh || !collateralAmount}
            className="w-full bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 disabled:bg-gray-400"
          >
            {isApprovingUsdh ? 'Approving USDH...' : '1. Approve USDH'}
          </button>

          {approveUsdhSuccess && (
            <div className="bg-green-50 border border-green-200 p-2 rounded text-sm text-green-700">
              ✅ USDH Approved! Now click "Open Short Position"
            </div>
          )}

          {/* Open Position Button */}
          <button
            onClick={handleOpenPosition}
            disabled={isOpening || !collateralAmount || !borrowAmount}
            className="w-full bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:bg-gray-400"
          >
            {isOpening ? 'Opening Position...' : '2. Open Short Position'}
          </button>

          {openSuccess && (
            <div className="bg-green-50 border border-green-200 p-2 rounded text-sm text-green-700">
              ✅ Position Opened Successfully!
            </div>
          )}
        </div>
      )}
    </div>
  )
}