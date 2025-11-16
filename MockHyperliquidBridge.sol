// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MockHyperliquidBridge
 * @notice Mock bridge that emits events for keeper to watch
 */
contract MockHyperliquidBridge {
    address public positionManager;
    address public keeper;

    struct Order {
        address user;
        bool isSell;
        uint256 hypeAmount;
        uint256 usdhAmount;
        bool confirmed;
    }

    mapping(bytes32 => Order) public orders;

    event OrderPlaced(
        bytes32 indexed orderId,
        address indexed user,
        bool isSell,
        uint256 hypeAmount,
        uint256 usdhAmount
    );

    event OrderConfirmed(
        bytes32 indexed orderId,
        uint256 actualHype,
        uint256 actualUsdh,
        bool success
    );

    constructor(address _positionManager, address _keeper) {
        require(_positionManager != address(0), "Invalid PM");
        require(_keeper != address(0), "Invalid keeper");
        positionManager = _positionManager;
        keeper = _keeper;
    }

    modifier onlyPM() {
        require(msg.sender == positionManager, "Only PM");
        _;
    }

    modifier onlyKeeper() {
        require(msg.sender == keeper, "Only keeper");
        _;
    }

    function placeOrder(
        address user,
        bool isSell,
        uint256 hypeAmount,
        uint256 usdhAmount
    ) external onlyPM returns (bytes32) {
        bytes32 orderId = keccak256(abi.encodePacked(user, block.timestamp, hypeAmount));

        orders[orderId] = Order({
            user: user,
            isSell: isSell,
            hypeAmount: hypeAmount,
            usdhAmount: usdhAmount,
            confirmed: false
        });

        emit OrderPlaced(orderId, user, isSell, hypeAmount, usdhAmount);
        return orderId;
    }

    function confirmOrder(
        bytes32 orderId,
        uint256 actualHype,
        uint256 actualUsdh,
        bool success
    ) external onlyKeeper {
        require(orders[orderId].user != address(0), "Order not found");
        require(!orders[orderId].confirmed, "Already confirmed");

        orders[orderId].confirmed = true;
        emit OrderConfirmed(orderId, actualHype, actualUsdh, success);
    }
}