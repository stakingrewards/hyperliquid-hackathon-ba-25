// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title SimpleCollateralManager
 * @notice Simple collateral manager for locking USDH
 */
contract SimpleCollateralManager {
    IERC20 public immutable usdh;
    address public positionManager;

    mapping(address => uint256) public locked;

    event CollateralLocked(address indexed user, uint256 amount);
    event CollateralUnlocked(address indexed user, uint256 amount);

    constructor(address _usdh, address _positionManager) {
        require(_usdh != address(0), "Invalid USDH");
        require(_positionManager != address(0), "Invalid PM");
        usdh = IERC20(_usdh);
        positionManager = _positionManager;
    }

    modifier onlyPM() {
        require(msg.sender == positionManager, "Only PM");
        _;
    }

    function deposit(address user, uint256 amount) external onlyPM {
        require(usdh.transferFrom(user, address(this), amount), "Transfer failed");
    }

    function lock(address user, uint256 amount) external onlyPM {
        locked[user] += amount;
        emit CollateralLocked(user, amount);
    }

    function unlock(address user, uint256 amount) external onlyPM {
        require(locked[user] >= amount, "Insufficient locked");
        locked[user] -= amount;
        emit CollateralUnlocked(user, amount);
    }

    function withdraw(address user, uint256 amount) external onlyPM {
        require(usdh.transfer(user, amount), "Transfer failed");
    }

    function getLocked(address user) external view returns (uint256) {
        return locked[user];
    }
}