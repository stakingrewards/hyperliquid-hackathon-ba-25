// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./SimplePriceOracle.sol";
import "./SimpleLendingVault.sol";
import "./SimpleCollateralManager.sol";
import "./MockHyperliquidBridge.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title SimplePositionManager
 * @notice Main contract for Hyperliquid spot shorting - SIMPLIFIED for hackathon
 */
contract SimplePositionManager {

    SimplePriceOracle public oracle;
    SimpleLendingVault public vault;
    SimpleCollateralManager public collateralManager;
    MockHyperliquidBridge public bridge;

    IERC20 public hype;
    IERC20 public usdh;

    uint256 public constant MAX_LTV_BPS = 7000; // 70%

    struct Position {
        uint256 collateralAmount;  // USDH locked (6 decimals)
        uint256 borrowedHype;      // HYPE borrowed (18 decimals)
        bool isActive;
    }

    mapping(address => Position) public positions;

    event PositionOpened(address indexed user, uint256 collateral, uint256 borrowed, bytes32 orderId);
    event PositionClosed(address indexed user, uint256 repaid, uint256 unlocked);

    constructor(
        address _oracle,
        address _vault,
        address _collateralManager,
        address _bridge,
        address _hype,
        address _usdh
    ) {
        oracle = SimplePriceOracle(_oracle);
        vault = SimpleLendingVault(_vault);
        collateralManager = SimpleCollateralManager(_collateralManager);
        bridge = MockHyperliquidBridge(_bridge);
        hype = IERC20(_hype);
        usdh = IERC20(_usdh);
    }

    /**
     * @notice Open a short position
     * @param collateralAmount USDH to lock as collateral (6 decimals)
     * @param borrowAmount HYPE to borrow and sell (18 decimals)
     */
    function openPosition(
        uint256 collateralAmount,
        uint256 borrowAmount
    ) external returns (bytes32 orderId) {
        require(!positions[msg.sender].isActive, "Position exists");
        require(collateralAmount > 0, "Zero collateral");
        require(borrowAmount > 0, "Zero borrow");

        // Check LTV: borrowed value <= 70% of collateral value
        uint256 hypePrice = oracle.getHypePrice();  // 8 decimals
        uint256 usdhPrice = oracle.getUsdhPrice();  // 8 decimals

        // Collateral value: collateralAmount (6d) * usdhPrice (8d) / 1e8 = USD value (6d)
        uint256 collateralValue = (collateralAmount * usdhPrice) / 1e8;

        // Borrow value: borrowAmount (18d) * hypePrice (8d) / 1e18 = USD value (8d)
        // Convert to 6 decimals: / 1e8 * 1e6 = / 1e2
        uint256 borrowValue = (borrowAmount * hypePrice) / 1e20;

        // Check LTV
        uint256 maxBorrow = (collateralValue * MAX_LTV_BPS) / 10000;
        require(borrowValue <= maxBorrow, "Exceeds LTV");

        // 1. Take collateral from user
        collateralManager.deposit(msg.sender, collateralAmount);

        // 2. Lock it
        collateralManager.lock(msg.sender, collateralAmount);

        // 3. Borrow HYPE to user
        vault.borrow(msg.sender, borrowAmount);

        // 4. Place sell order (user will transfer HYPE to bridge separately)
        orderId = bridge.placeOrder(
            msg.sender,
            true,  // isSell
            borrowAmount,
            0  // minUsdh - keeper will fill actual amount
        );

        // 5. Record position
        positions[msg.sender] = Position({
            collateralAmount: collateralAmount,
            borrowedHype: borrowAmount,
            isActive: true
        });

        emit PositionOpened(msg.sender, collateralAmount, borrowAmount, orderId);
    }

    /**
     * @notice Close position and repay
     */
    function closePosition() external {
        Position storage pos = positions[msg.sender];
        require(pos.isActive, "No position");

        // User must have bought back HYPE and approved this contract

        // 1. Repay HYPE to vault
        vault.repay(msg.sender, pos.borrowedHype);

        // 2. Unlock collateral
        collateralManager.unlock(msg.sender, pos.collateralAmount);

        // 3. Return collateral to user
        collateralManager.withdraw(msg.sender, pos.collateralAmount);

        // 4. Clear position
        emit PositionClosed(msg.sender, pos.borrowedHype, pos.collateralAmount);
        delete positions[msg.sender];
    }

    /**
     * @notice Get position info
     */
    function getPosition(address user) external view returns (
        uint256 collateral,
        uint256 borrowed,
        bool active,
        uint256 healthFactor
    ) {
        Position memory pos = positions[user];
        collateral = pos.collateralAmount;
        borrowed = pos.borrowedHype;
        active = pos.isActive;

        if (!active || borrowed == 0) {
            healthFactor = type(uint256).max;
            return (collateral, borrowed, active, healthFactor);
        }

        uint256 hypePrice = oracle.getHypePrice();
        uint256 usdhPrice = oracle.getUsdhPrice();

        uint256 collateralValue = (collateral * usdhPrice) / 1e8;
        uint256 borrowValue = (borrowed * hypePrice) / 1e20;

        healthFactor = (collateralValue * 10000) / borrowValue;
    }
}