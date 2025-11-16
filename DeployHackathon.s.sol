// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/SimplePriceOracle.sol";
import "../src/SimpleLendingVault.sol";
import "../src/SimpleCollateralManager.sol";
import "../src/MockHyperliquidBridge.sol";
import "../src/SimplePositionManager.sol";

/**
 * @title DeploySimple
 * @notice Deploy with calculated address prediction
 */
contract DeployHackathon is Script {
    address constant WHYPE = 0x5555555555555555555555555555555555555555;
    address constant USDH = 0x22222245c52C817f95b74664AE8546B490222222;

    function run() external {
        address deployer = msg.sender;
        console.log("=== SIMPLE DEPLOYMENT ===");
        console.log("Deployer:", deployer);

        vm.startBroadcast();

        // 1. Deploy Oracle
        SimplePriceOracle oracle = new SimplePriceOracle();
        
        // 2. Calculate what PM address WILL BE (it's nonce+4 from current)
        address predictedPM = computeCreateAddress(deployer, vm.getNonce(deployer) + 3);
        console.log("Predicted PM:", predictedPM);

        // 3. Deploy supporting contracts with predicted PM address
        SimpleLendingVault vault = new SimpleLendingVault(WHYPE, predictedPM);
        SimpleCollateralManager collateral = new SimpleCollateralManager(USDH, predictedPM);
        MockHyperliquidBridge bridge = new MockHyperliquidBridge(predictedPM, deployer);

        // 4. NOW deploy PM with real addresses (should match predicted)
        SimplePositionManager pm = new SimplePositionManager(
            address(oracle),
            address(vault),
            address(collateral),
            address(bridge),
            WHYPE,
            USDH
        );

        require(address(pm) == predictedPM, "Address mismatch!");

        vm.stopBroadcast();

        console.log("\n=== SUCCESS ===");
        console.log("Oracle:              ", address(oracle));
        console.log("PositionManager:     ", address(pm));
        console.log("Vault:               ", address(vault));
        console.log("CollateralManager:   ", address(collateral));
        console.log("Bridge:              ", address(bridge));
    }
}