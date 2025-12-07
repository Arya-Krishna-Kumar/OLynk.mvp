"""
Base Connector Class
All integration connectors inherit from this base class.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from datetime import datetime


class BaseConnector(ABC):
    """Base class for all integration connectors"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        """
        Initialize connector.
        
        Args:
            tenant_id: Tenant ID for multi-tenant isolation
            credentials: Connection credentials (API keys, tokens, etc.)
        """
        self.tenant_id = tenant_id
        self.credentials = credentials
        self.source_type = self.__class__.__name__.replace("Connector", "").lower()
    
    @abstractmethod
    def test_connection(self) -> bool:
        """
        Test if connection to source is working.
        
        Returns:
            True if connection successful, False otherwise
        """
        pass
    
    @abstractmethod
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """
        Fetch orders from source.
        
        Args:
            since: Only fetch orders since this datetime
            
        Returns:
            List of raw order dictionaries
        """
        pass
    
    @abstractmethod
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """
        Fetch payments from source.
        
        Args:
            since: Only fetch payments since this datetime
            
        Returns:
            List of raw payment dictionaries
        """
        pass
    
    def transform_order(self, raw_order: Dict[str, Any]) -> Dict[str, Any]:
        """
        Transform raw order to internal schema.
        Override in subclasses for source-specific transformations.
        
        Args:
            raw_order: Raw order data from source
            
        Returns:
            Transformed order data
        """
        return raw_order
    
    def transform_payment(self, raw_payment: Dict[str, Any]) -> Dict[str, Any]:
        """
        Transform raw payment to internal schema.
        Override in subclasses for source-specific transformations.
        
        Args:
            raw_payment: Raw payment data from source
            
        Returns:
            Transformed payment data
        """
        return raw_payment

