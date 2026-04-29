export interface SmartContractTemplate {
  id: string;
  name: string;
  description: string;
  code: string;
}

export const SMART_CONTRACT_TEMPLATES: SmartContractTemplate[] = [
  {
    id: 'escrow',
    name: 'Arbitration Escrow',
    description: 'A trustless escrow with a multi-sig legal override for arbitration.',
    code: `// BHARAT LEGAL AI - ELITE SMART CONTRACT TEMPLATE
// Type: Arbitration Escrow with Legal Override
// Compliance: Section 10 Indian Contract Act (ICA)

pragma solidity ^0.8.0;

contract ArbitrationEscrow {
    address public petitioner;
    address public respondent;
    address public arbitrator; // Bharat Legal AI Multi-Sig Address
    
    uint256 public disputeAmount;
    bool public isDisputed;

    constructor(address _respondent, address _arbitrator) payable {
        petitioner = msg.sender;
        respondent = _respondent;
        arbitrator = _arbitrator;
        disputeAmount = msg.value;
    }

    function triggerDispute() external {
        require(msg.sender == petitioner || msg.sender == respondent, "Unauthorized");
        isDisputed = true;
        // Signals Bharat Legal AI for immediate Orchestration
    }

    function resolveByArbitrator(address winner) external {
        require(msg.sender == arbitrator, "Only Arbitrator (Legal AI) can resolve");
        require(isDisputed, "No active dispute detected");
        payable(winner).transfer(address(this).balance);
    }
}`
  },
  {
    id: 'sla',
    name: 'SLA Performance Guarantee',
    description: 'Automated penalties for service level breaches tracked via Oracles.',
    code: `// BHARAT LEGAL AI - ELITE SMART CONTRACT TEMPLATE
// Type: Service Level Agreement (SLA) with Oracle Penalty
// Compliance: Information Technology Act (IT Act)

pragma solidity ^0.8.0;

contract performanceSLA {
    address public client;
    address public provider;
    uint256 public deposit;
    uint256 public uptimeThreshold = 999; // 99.9%
    
    constructor(address _provider) payable {
        client = msg.sender;
        provider = _provider;
        deposit = msg.value;
    }

    function reportDowntime(uint256 measuredUptime) external {
        // Typically called by a verified Chainlink Oracle
        if (measuredUptime < uptimeThreshold) {
            uint256 penalty = deposit / 10; // 10% penalty
            payable(client).transfer(penalty);
            deposit -= penalty;
        }
    }
}`
  },
  {
    id: 'ip-licensing',
    name: 'IP Licensing & Royalty',
    description: 'Dynamic royalty distribution for digital intellectual property.',
    code: `// BHARAT LEGAL AI - ELITE SMART CONTRACT TEMPLATE
// Type: IP Licensing and Revenue Share
// Compliance: Copyright Act, 1957 (Digital Rights)

pragma solidity ^0.8.0;

contract IPLicensing {
    address public creator;
    address public licensee;
    uint256 public royaltyPermill = 50; // 5% Royalty

    constructor(address _licensee) {
        creator = msg.sender;
        licensee = _licensee;
    }

    function processsale() external payable {
        require(msg.sender == licensee, "Only licensee can process sales");
        uint256 royalty = (msg.value * royaltyPermill) / 1000;
        payable(creator).transfer(royalty);
        // Balance remains for licensee
    }
}`
  }
];
