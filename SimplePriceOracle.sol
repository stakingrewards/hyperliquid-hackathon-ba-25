// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title SimplePriceOracle
 * @notice Returns fixed prices for demo - $70 HYPE, $1 USDH
 */
contract SimplePriceOracle {
    // Fixed prices (8 decimals)
    uint256 public constant HYPE_PRICE = 70_00000000;  // $70
    uint256 public constant USDH_PRICE = 1_00000000;   // $1

    function getHypePrice() external pure returns (uint256) {
        return HYPE_PRICE;
    }

    function getUsdhPrice() external pure returns (uint256) {
        return USDH_PRICE;
    }
}