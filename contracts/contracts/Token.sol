// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract Token is ERC20, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    
    // Événements pour le tracking
    event TokensMinted(address indexed to, uint256 amount, string reason);
    event TokensBurned(address indexed from, uint256 amount, string reason);
    
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) ERC20(name, symbol) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(BURNER_ROLE, msg.sender);
        
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply * 10 ** decimals());
            emit TokensMinted(msg.sender, initialSupply * 10 ** decimals(), "Initial supply");
        }
    }
    
    // Fonction pour mint (émettre) des tokens
    function mint(address to, uint256 amount, string memory reason) 
        external 
        onlyRole(MINTER_ROLE)
        whenNotPaused
    {
        _mint(to, amount);
        emit TokensMinted(to, amount, reason);
    }
    
    // Fonction pour burn (détruire) des tokens
    function burn(uint256 amount, string memory reason) 
        external 
        onlyRole(BURNER_ROLE)
        whenNotPaused
    {
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount, reason);
    }
    
    // Fonction pour burn des tokens d'un autre address (avec allowance)
    function burnFrom(address account, uint256 amount, string memory reason) 
        external 
        onlyRole(BURNER_ROLE)
        whenNotPaused
    {
        _spendAllowance(account, msg.sender, amount);
        _burn(account, amount);
        emit TokensBurned(account, amount, reason);
    }
    
    // Fonction pour mettre en pause le contrat (en cas d'urgence)
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    // Fonction pour reprendre les opérations
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
    
    // Override pour supporter les interfaces
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC20, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}