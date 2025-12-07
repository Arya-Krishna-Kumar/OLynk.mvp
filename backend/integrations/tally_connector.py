"""
Tally Integration Connector
Handles order and payment data from Tally ERP
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime
from .base_connector import BaseConnector


class TallyConnector(BaseConnector):
    """Tally API connector for reading order and payment data"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.api_url = credentials.get('api_url', '')
        self.api_key = credentials.get('api_key', '')
        self.company_name = credentials.get('company_name', '')
    
    def test_connection(self) -> bool:
        """Test if Tally connection is working"""
        try:
            response = requests.get(
                f'{self.api_url}/api/v1/companies',
                headers={'Authorization': f'Bearer {self.api_key}'}
            )
            response.raise_for_status()
            return True
        except:
            return False
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """
        Fetch sales orders/invoices from Tally
        Note: Tally API structure may vary based on version and setup
        """
        try:
            params = {}
            if since:
                params['from_date'] = since.strftime('%Y-%m-%d')
            
            response = requests.get(
                f'{self.api_url}/api/v1/sales',
                headers={
                    'Authorization': f'Bearer {self.api_key}',
                    'Company': self.company_name
                },
                params=params
            )
            response.raise_for_status()
            data = response.json()
            
            orders = []
            for item in data.get('data', []):
                orders.append({
                    'order_id': item.get('voucher_number', ''),
                    'order_number': item.get('voucher_number', ''),
                    'order_date': item.get('date', datetime.now().isoformat()),
                    'customer_id': item.get('party_name', ''),
                    'customer_name': item.get('party_name', ''),
                    'total_amount': float(item.get('amount', 0)),
                    'currency': item.get('currency', 'INR'),
                    'status': 'completed',
                    'metadata': {
                        'source': 'tally',
                        'voucher_type': item.get('voucher_type', ''),
                        'raw_data': item
                    }
                })
            
            return orders
        except Exception as e:
            print(f"Error fetching Tally orders: {e}")
            return []
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch payment receipts from Tally"""
        try:
            params = {}
            if since:
                params['from_date'] = since.strftime('%Y-%m-%d')
            
            response = requests.get(
                f'{self.api_url}/api/v1/receipts',
                headers={
                    'Authorization': f'Bearer {self.api_key}',
                    'Company': self.company_name
                },
                params=params
            )
            response.raise_for_status()
            data = response.json()
            
            payments = []
            for item in data.get('data', []):
                payments.append({
                    'payment_id': item.get('voucher_number', ''),
                    'order_id': item.get('reference_number', ''),
                    'amount': float(item.get('amount', 0)),
                    'currency': item.get('currency', 'INR'),
                    'payment_method': item.get('payment_mode', ''),
                    'payment_gateway': 'tally',
                    'status': 'completed',
                    'payment_date': item.get('date', datetime.now().isoformat()),
                    'metadata': {
                        'source': 'tally',
                        'voucher_type': item.get('voucher_type', ''),
                        'raw_data': item
                    }
                })
            
            return payments
        except Exception as e:
            print(f"Error fetching Tally payments: {e}")
            return []

