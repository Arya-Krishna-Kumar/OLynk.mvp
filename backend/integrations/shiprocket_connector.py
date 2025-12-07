"""
Shiprocket Integration Connector
Handles shipment and order data from Shiprocket
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from .base_connector import BaseConnector


class ShiprocketConnector(BaseConnector):
    """Shiprocket API connector for reading shipment and order data"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.email = credentials.get('email', '')
        self.password = credentials.get('password', '')
        self.base_url = 'https://apiv2.shiprocket.in/v1/external'
        self.token = None
        self.token_expires_at = None
    
    def _get_token(self) -> str:
        """Get or refresh authentication token"""
        if self.token and self.token_expires_at and datetime.now() < self.token_expires_at:
            return self.token
        
        try:
            response = requests.post(
                f'{self.base_url}/auth/login',
                json={
                    'email': self.email,
                    'password': self.password
                }
            )
            response.raise_for_status()
            data = response.json()
            self.token = data.get('token', '')
            # Token typically expires in 24 hours, refresh 1 hour early
            self.token_expires_at = datetime.now() + timedelta(hours=23)
            return self.token
        except Exception as e:
            print(f"Error getting Shiprocket token: {e}")
            raise
    
    def test_connection(self) -> bool:
        """Test if Shiprocket connection is working"""
        try:
            token = self._get_token()
            response = requests.get(
                f'{self.base_url}/orders',
                headers={'Authorization': f'Bearer {token}'},
                params={'per_page': 1}
            )
            response.raise_for_status()
            return True
        except:
            return False
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch orders from Shiprocket"""
        try:
            token = self._get_token()
            orders = []
            page = 1
            per_page = 100
            
            while True:
                params = {'page': page, 'per_page': per_page}
                if since:
                    params['created_at_from'] = since.isoformat()
                
                response = requests.get(
                    f'{self.base_url}/orders',
                    headers={'Authorization': f'Bearer {token}'},
                    params=params
                )
                response.raise_for_status()
                data = response.json()
                
                items = data.get('data', {}).get('orders', [])
                if not items:
                    break
                
                orders.extend(items)
                
                if len(items) < per_page:
                    break
                
                page += 1
            
            return orders
        except Exception as e:
            print(f"Error fetching Shiprocket orders: {e}")
            return []
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Shiprocket doesn't have direct payment data, return empty"""
        return []
    
    def fetch_shipments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch shipments from Shiprocket"""
        try:
            token = self._get_token()
            shipments = []
            page = 1
            per_page = 100
            
            while True:
                params = {'page': page, 'per_page': per_page}
                if since:
                    params['created_at_from'] = since.isoformat()
                
                response = requests.get(
                    f'{self.base_url}/orders',
                    headers={'Authorization': f'Bearer {token}'},
                    params=params
                )
                response.raise_for_status()
                data = response.json()
                
                items = data.get('data', {}).get('orders', [])
                if not items:
                    break
                
                # Extract shipment data from orders
                for order in items:
                    if order.get('shipment_id'):
                        shipments.append({
                            'shipment_id': order.get('shipment_id', ''),
                            'order_id': order.get('order_id', ''),
                            'tracking_number': order.get('awb_code', ''),
                            'carrier': order.get('carrier_name', ''),
                            'status': order.get('status', ''),
                            'shipped_date': order.get('shipment_date', ''),
                            'raw_data': order
                        })
                
                if len(items) < per_page:
                    break
                
                page += 1
            
            return shipments
        except Exception as e:
            print(f"Error fetching Shiprocket shipments: {e}")
            return []

