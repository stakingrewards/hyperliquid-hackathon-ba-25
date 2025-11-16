// lib/contracts.ts - Updated for Simplified Hackathon Contracts

// 1. Contract addresses (read from env at build time)
export const CONTRACTS = {
  positionManager:
    (process.env.NEXT_PUBLIC_POSITION_MANAGER as `0x${string}`) || '0x',
  lendingVault:
    (process.env.NEXT_PUBLIC_LENDING_VAULT as `0x${string}`) || '0x',
  collateralManager:
    (process.env.NEXT_PUBLIC_COLLATERAL_MANAGER as `0x${string}`) || '0x',
  oracle:
    (process.env.NEXT_PUBLIC_ORACLE as `0x${string}`) || '0x',
  whype: (process.env.NEXT_PUBLIC_WHYPE_TOKEN as `0x${string}`) || '0x',
  usdh: (process.env.NEXT_PUBLIC_USDH_TOKEN as `0x${string}`) || '0x',
  hyperliquidBridge:
    (process.env.NEXT_PUBLIC_HYPERLIQUID_BRIDGE as `0x${string}`) || '0x',
}

// 2. Position Manager ABI - SIMPLIFIED for hackathon
export const POSITION_MANAGER_ABI = [
  {
    inputs: [
      { name: 'collateralAmount', type: 'uint256' },
      { name: 'borrowAmount', type: 'uint256' },
    ],
    name: 'openPosition',
    outputs: [{ name: 'orderId', type: 'bytes32' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'closePosition',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'getPosition',
    outputs: [
      { name: 'collateral', type: 'uint256' },
      { name: 'borrowed', type: 'uint256' },
      { name: 'active', type: 'bool' },
      { name: 'healthFactor', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'getCurrentRate',
    outputs: [
      { name: 'rateBPS', type: 'uint256' },
      { name: 'tierIndex', type: 'uint256' },
      { name: 'baseRate', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const

// 3. Oracle ABI - Simple fixed price oracle
export const ORACLE_ABI = [
  {
    inputs: [],
    name: 'getHypePrice',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'pure',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getUsdhPrice',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'pure',
    type: 'function',
  },
  {
    inputs: [],
    name: 'HYPE_PRICE',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'USDH_PRICE',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

// 4. ERC20 ABI
export const ERC20_ABI = [
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

// 5. Hyperliquid Bridge ABI
export const HYPERLIQUID_BRIDGE_ABI = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'bytes32', name: 'orderId', type: 'bytes32' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'bool', name: 'isSell', type: 'bool' },
      { indexed: false, internalType: 'uint256', name: 'hypeAmount', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'usdhAmount', type: 'uint256' },
    ],
    name: 'OrderPlaced',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'bytes32', name: 'orderId', type: 'bytes32' },
      { indexed: false, internalType: 'uint256', name: 'actualHypeAmount', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'actualUsdhAmount', type: 'uint256' },
      { indexed: false, internalType: 'bool', name: 'success', type: 'bool' },
    ],
    name: 'OrderConfirmed',
    type: 'event',
  },
] as const

// 6. Collateral Manager ABI - SIMPLIFIED
export const COLLATERAL_MANAGER_ABI = [
  {
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'deposit',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'withdraw',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'address' }],
    name: 'collateral',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'totalCollateral',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'availableCollateral',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

// 7. Lending Vault ABI - SIMPLIFIED
export const LENDING_VAULT_ABI = [
  {
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'borrow',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'repay',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'address' }],
    name: 'borrowed',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'amount', type: 'uint256' }],
    name: 'deposit',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'amount', type: 'uint256' }],
    name: 'withdraw',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'totalDeposits',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'utilizationRate',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const