// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "./YieldOptimizerWithSwap.sol";
import "./SwapModule.sol";

/**
 * @title DeployYieldOptimizerWithSwap_Split
 * @notice Deployment script - DEPLOY ONLY, configure separately
 */
contract DeployYieldOptimizerWithSwap_Split is Script {
    function run() external {
        address asset = vm.envAddress("ASSET_ADDRESS");
        address glueXRouter = vm.envAddress("GLUEX_ROUTER_ADDRESS");

        // Read deployer private key
        string memory privateKeyStr = vm.envString("PRIVATE_KEY");
        uint256 deployerPrivateKey;

        if (
            bytes(privateKeyStr).length > 2 &&
            bytes(privateKeyStr)[0] == "0" &&
            bytes(privateKeyStr)[1] == "x"
        ) {
            deployerPrivateKey = vm.parseUint(privateKeyStr);
        } else {
            string memory prefixedKey = string(
                abi.encodePacked("0x", privateKeyStr)
            );
            deployerPrivateKey = vm.parseUint(prefixedKey);
        }

        vm.startBroadcast(deployerPrivateKey);

        // Deploy SwapModule first
        SwapModule swapModule = new SwapModule(
            glueXRouter,
            50 // 0.5% default slippage
        );

        console.log("=== SwapModule Deployed ===");
        console.log("SwapModule Address:", address(swapModule));
        console.log("GlueX Router:", glueXRouter);
        console.log("");

        // ONLY DEPLOY - No configuration to avoid gas limit
        YieldOptimizerWithSwap optimizer = new YieldOptimizerWithSwap(
            asset,
            address(swapModule),
            "BIS Yield Optimizer V2",
            "BIS-YO-V2"
        );

        // Authorize optimizer to use swap module
        swapModule.setAuthorizedCaller(address(optimizer), true);
        console.log("Authorized optimizer in SwapModule");

        vm.stopBroadcast();

        console.log("");
        console.log("=== YieldOptimizer with Swap Deployed ===");
        console.log("Contract Address:", address(optimizer));
        console.log("Asset:", asset);
        console.log("SwapModule:", address(swapModule));
        console.log("");
        console.log("Next: Run configure script to whitelist vaults");
    }
}
