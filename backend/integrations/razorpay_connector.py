"""
Razorpay Integration Connector
Handles payment data synchronization from Razorpay
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime
from .base_connector import BaseConnector


class RazorpayConnector(BaseConnector):
    """Razorpay API connector for reading payment data"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.key_id = credentials.get('key_id', '')
        self.key_secret = credentials.get('key_secret', '')
        self.base_url = 'https://api.razorpay.com/v1'
    
    def test_connection(self) -> bool:
        """Test if Razorpay connection is working"""
        try:
            response = requests.get(
                f"{self.base_url}/payments",
                auth=(self.key_id, self.key_secret),
                params={'count': 1}
            )
            response.raise_for_status()
            return True
        except:
            return False
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """
        Razorpay doesn't have orders, but we can create order-like records from payments
        """
        payments = self.fetch_payments(since)
        orders = []
        for payment in payments:
            orders.append({
                'order_id': payment.get('order_id', payment.get('id')),
                'order_number': payment.get('order_id', ''),
                'order_date': payment.get('created_at', datetime.now().isoformat()),
                'customer_id': payment.get('customer_id', ''),
                'customer_email': payment.get('email', ''),
                'total_amount': float(payment.get('amount', 0)) / 100,  # Razorpay amounts are in paise
                'currency': payment.get('currency', 'INR'),
                'status': payment.get('status', ''),
                'raw_data': payment
            })
        return orders
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch payments from Razorpay"""
        payments = []
        count = 100
        skip = 0
        
        try:
            while True:
                params = {'count': count, 'skip': skip}
                if since:
                    params['from'] = int(since.timestamp())
                    params['to'] = int(datetime.now().timestamp())
                
                response = requests.get(
                    f"{self.base_url}/payments",
                    auth=(self.key_id, self.key_secret),
                    params=params
                )
                response.raise_for_status()
                data = response.json()
                
                items = data.get('items', [])
                if not items:
                    break
                
                payments.extend(items)
                
                if len(items) < count:
                    break
                
                skip += count
            
            return payments
        except Exception as e:
            print(f"Error fetching Razorpay payments: {e}")
            return []
    
    def transform_payment(self, raw_payment: Dict[str, Any]) -> Dict[str, Any]:
        """Transform Razorpay payment to internal schema"""
        return {
            'payment_id': raw_payment.get('id', ''),
            'order_id': raw_payment.get('order_id', ''),
            'amount': float(raw_payment.get('amount', 0)) / 100,  # Convert paise to rupees
            'currency': raw_payment.get('currency', 'INR'),
            'payment_method': raw_payment.get('method', ''),
            'payment_gateway': 'razorpay',
            'status': raw_payment.get('status', ''),
            'transaction_id': raw_payment.get('id', ''),
            'payment_date': datetime.fromtimestamp(raw_payment.get('created_at', 0)).isoformat(),
            'metadata': {
                'source': 'razorpay',
                'contact': raw_payment.get('contact', ''),
                'email': raw_payment.get('email', ''),
                'notes': raw_payment.get('notes', {}),
                'raw_data': raw_payment
            }
        }

