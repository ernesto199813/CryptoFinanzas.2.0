// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract YieldPool is Ownable, ReentrancyGuard {
    IERC20 public stakingToken;
    uint256 public rewardRate = 10; // 10% APR simplified

    struct UserInfo {
        uint256 amount;
        uint256 rewardDebt;
        uint256 lastStakeTime;
    }

    mapping(address => UserInfo) public userInfo;

    event Stake(address indexed user, uint256 amount);
    event Unstake(address indexed user, uint256 amount);
    event Claim(address indexed user, uint256 amount);

    constructor(address _stakingToken) Ownable(msg.sender) {
        stakingToken = IERC20(_stakingToken);
    }

    function calculateReward(address _user) public view returns (uint256) {
        UserInfo storage user = userInfo[_user];
        if (user.amount == 0) return 0;
        
        uint256 timeElapsed = block.timestamp - user.lastStakeTime;
        // Reward = amount * rate * time / (365 days * 100)
        return (user.amount * rewardRate * timeElapsed) / (365 days * 100);
    }

    function stake(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Amount must be > 0");
        
        // Settle pending rewards
        uint256 pending = calculateReward(msg.sender);
        if (pending > 0) {
            user.rewardDebt += pending;
        }

        stakingToken.transferFrom(msg.sender, address(this), _amount);
        
        UserInfo storage user = userInfo[msg.sender];
        user.amount += _amount;
        user.lastStakeTime = block.timestamp;

        emit Stake(msg.sender, _amount);
    }

    function unstake(uint256 _amount) external nonReentrant {
        UserInfo storage user = userInfo[msg.sender];
        require(user.amount >= _amount, "Insufficient staked amount");

        uint256 pending = calculateReward(msg.sender);
        user.rewardDebt += pending;
        
        user.amount -= _amount;
        user.lastStakeTime = block.timestamp;
        
        stakingToken.transfer(msg.sender, _amount);

        emit Unstake(msg.sender, _amount);
    }

    function claimRewards() external nonReentrant {
        UserInfo storage user = userInfo[msg.sender];
        uint256 pending = calculateReward(msg.sender) + user.rewardDebt;
        require(pending > 0, "No rewards to claim");

        user.rewardDebt = 0;
        user.lastStakeTime = block.timestamp;
        
        // This assumes the pool has enough tokens to pay as rewards
        stakingToken.transfer(msg.sender, pending);

        emit Claim(msg.sender, pending);
    }

    function setRewardRate(uint256 _newRate) external onlyOwner {
        rewardRate = _newRate;
    }
}
