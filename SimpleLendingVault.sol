// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title SimpleLendingVault
 * @notice Simple vault for borrowing HYPE
 */
contract SimpleLendingVault {
    IERC20 public immutable hype;
    address public positionManager;

    mapping(address => uint256) public borrowed;

    event Borrowed(address indexed user, uint256 amount);
    event Repaid(address indexed user, uint256 amount);

    constructor(address _hype, address _positionManager) {
        require(_hype != address(0), "Invalid HYPE");
        require(_positionManager != address(0), "Invalid PM");
        hype = IERC20(_hype);
        positionManager = _positionManager;
    }

    modifier onlyPM() {
        require(msg.sender == positionManager, "Only PM");
        _;
    }

    function borrow(address user, uint256 amount) external onlyPM {
        borrowed[user] += amount;
        require(hype.transfer(user, amount), "Transfer failed");
        emit Borrowed(user, amount);
    }

    function repay(address user, uint256 amount) external onlyPM {
        require(borrowed[user] >= amount, "Repay too much");
        borrowed[user] -= amount;
        require(hype.transferFrom(user, address(this), amount), "Transfer failed");
        emit Repaid(user, amount);
    }

    function getBorrowed(address user) external view returns (uint256) {
        return borrowed[user];
    }
}