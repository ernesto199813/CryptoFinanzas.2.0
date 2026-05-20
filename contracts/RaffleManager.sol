// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract RaffleManager is Ownable, ReentrancyGuard {
    IERC20 public rewardToken;

    struct Raffle {
        uint256 id;
        string title;
        uint256 totalPrize;
        uint256 endTime;
        bool completed;
        address[] participants;
        address winner;
    }

    uint256 public nextRaffleId;
    mapping(uint256 => Raffle) public raffles;

    event RaffleCreated(uint256 id, string title, uint256 prize);
    event JoinedRaffle(uint256 raffleId, address participant);
    event WinnerSelected(uint256 raffleId, address winner);

    constructor(address _rewardToken) Ownable(msg.sender) {
        rewardToken = IERC20(_rewardToken);
    }

    function createRaffle(string memory _title, uint256 _prize, uint256 _duration) external onlyOwner {
        require(rewardToken.balanceOf(address(this)) >= _prize, "Insufficient prize pool in contract");
        
        uint256 raffleId = nextRaffleId++;
        Raffle storage r = raffles[raffleId];
        r.id = raffleId;
        r.title = _title;
        r.totalPrize = _prize;
        r.endTime = block.timestamp + _duration;
        r.completed = false;

        emit RaffleCreated(raffleId, _title, _prize);
    }

    function enterRaffle(uint256 _raffleId) external {
        Raffle storage r = raffles[_raffleId];
        require(block.timestamp < r.endTime, "Raffle expired");
        require(!r.completed, "Raffle completed");
        
        // Check if already in
        for (uint i = 0; i < r.participants.length; i++) {
            require(r.participants[i] != msg.sender, "Already in raffle");
        }

        r.participants.push(msg.sender);
        emit JoinedRaffle(_raffleId, msg.sender);
    }

    function selectWinner(uint256 _raffleId) external onlyOwner {
        Raffle storage r = raffles[_raffleId];
        require(!r.completed, "Already completed");
        require(r.participants.length > 0, "No participants");

        // Pseudo-randomness for demo (In production use Chainlink VRF)
        uint256 winnerIndex = uint256(keccak256(abi.encodePacked(block.timestamp, block.prevrandao, r.participants.length))) % r.participants.length;
        address winner = r.participants[winnerIndex];

        r.winner = winner;
        r.completed = true;

        rewardToken.transfer(winner, r.totalPrize);

        emit WinnerSelected(_raffleId, winner);
    }

    function getParticipants(uint256 _raffleId) external view returns (address[] memory) {
        return raffles[_raffleId].participants;
    }
}
