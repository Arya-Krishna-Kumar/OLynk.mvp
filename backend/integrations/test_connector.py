"""
Test/Mock Connector - For testing integrations without real API credentials
This connector generates realistic mock data to test the entire ETL pipeline
"""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import random
from .base_connector import BaseConnector


class TestConnector(BaseConnector):
    """Mock connector that generates test data - no API credentials needed"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.source_type = credentials.get('source_type', 'test')
        # Ensure num_orders and num_payments are integers
        self.num_orders = int(credentials.get('num_orders', 10)) if credentials.get('num_orders') else 10
        self.num_payments = int(credentials.get('num_payments', 10)) if credentials.get('num_payments') else 10
        self.start_date = credentials.get('start_date')
        if self.start_date:
            self.start_date = datetime.fromisoformat(self.start_date)
        else:
            self.start_date = datetime.now() - timedelta(days=30)
        
        print(f"[DEBUG] TestConnector - Initialized with num_orders={self.num_orders}, num_payments={self.num_payments}")
        print(f"[DEBUG] TestConnector - Credentials received: {credentials}")
    
    def test_connection(self) -> bool:
        """Test connection always succeeds for mock connector"""
        return True
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Generate mock order data"""
        print(f"[DEBUG] TestConnector.fetch_orders - num_orders={self.num_orders}, since={since}")
        orders = []
        base_date = since or self.start_date
        
        # Normalize dates for comparison (remove timezone if present)
        if isinstance(base_date, str):
            base_date = datetime.fromisoformat(base_date.replace('Z', '+00:00'))
        
        base_date_naive = base_date.replace(tzinfo=None) if base_date.tzinfo else base_date
        now_naive = datetime.now()
        
        # Calculate days range safely
        days_diff = max(1, (now_naive - base_date_naive).days)
        
        for i in range(self.num_orders):
            order_date = base_date + timedelta(
                days=random.randint(0, days_diff),
                hours=random.randint(0, 23),
                minutes=random.randint(0, 59)
            )
            
            total_amount = round(random.uniform(10.0, 500.0), 2)
            subtotal = round(total_amount * 0.85, 2)
            tax = round(total_amount * 0.10, 2)
            shipping = round(total_amount * 0.05, 2)
            
            order = {
                'id': f"test_order_{i+1}_{int(order_date.timestamp())}",
                'order_id': f"ORD-{1000 + i}",
                'order_number': f"ORD-{1000 + i}",
                'order_date': order_date.isoformat(),
                'customer_id': f"CUST-{random.randint(1, 50)}",
                'customer_email': f"customer{random.randint(1, 50)}@example.com",
                'customer_name': f"Customer {random.randint(1, 50)}",
                'total_amount': total_amount,
                'subtotal': subtotal,
                'tax_amount': tax,
                'shipping_cost': shipping,
                'discount_amount': round(random.uniform(0, 20), 2),
                'currency': random.choice(['USD', 'INR', 'EUR']),
                'status': random.choice(['pending', 'processing', 'completed', 'cancelled']),
                'fulfillment_status': random.choice(['unfulfilled', 'partial', 'fulfilled', None]),
                'payment_status': random.choice(['pending', 'paid', 'refunded']),
                'item_count': random.randint(1, 5),
                'line_items': [
                    {
                        'product_id': f"PROD-{random.randint(1, 20)}",
                        'product_title': f"Product {random.randint(1, 20)}",
                        'quantity': random.randint(1, 3),
                        'price': round(random.uniform(5.0, 100.0), 2),
                        'line_total': round(random.uniform(5.0, 100.0), 2) * random.randint(1, 3)
                    }
                    for _ in range(random.randint(1, 3))
                ],
                'metadata': {
                    'source': 'test',
                    'test_mode': True,
                    'generated_at': datetime.now().isoformat()
                }
            }
            orders.append(order)
        
        print(f"[DEBUG] TestConnector.fetch_orders - Generated {len(orders)} orders")
        return orders
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Generate mock payment data"""
        print(f"[DEBUG] TestConnector.fetch_payments - num_payments={self.num_payments}, since={since}")
        payments = []
        base_date = since or self.start_date
        
        # Normalize dates for comparison (remove timezone if present)
        if isinstance(base_date, str):
            base_date = datetime.fromisoformat(base_date.replace('Z', '+00:00'))
        
        base_date_naive = base_date.replace(tzinfo=None) if base_date.tzinfo else base_date
        now_naive = datetime.now()
        
        # Calculate days range safely
        days_diff = max(1, (now_naive - base_date_naive).days)
        
        for i in range(self.num_payments):
            payment_date = base_date + timedelta(
                days=random.randint(0, days_diff),
                hours=random.randint(0, 23)
            )
            
            amount = round(random.uniform(10.0, 500.0), 2)
            
            payment = {
                'id': f"test_payment_{i+1}_{int(payment_date.timestamp())}",
                'payment_id': f"PAY-{2000 + i}",
                'order_id': f"ORD-{1000 + random.randint(0, self.num_orders - 1)}",
                'order_number': f"ORD-{1000 + random.randint(0, self.num_orders - 1)}",
                'amount': amount,
                'currency': random.choice(['USD', 'INR', 'EUR']),
                'payment_method': random.choice(['credit_card', 'debit_card', 'upi', 'bank_transfer', 'wallet']),
                'payment_gateway': random.choice(['razorpay', 'stripe', 'paypal', 'test_gateway']),
                'status': random.choice(['pending', 'completed', 'failed', 'refunded']),
                'transaction_id': f"TXN-{random.randint(100000, 999999)}",
                'payment_date': payment_date.isoformat(),
                'metadata': {
                    'source': 'test',
                    'test_mode': True,
                    'generated_at': datetime.now().isoformat()
                }
            }
            payments.append(payment)
        
        print(f"[DEBUG] TestConnector.fetch_payments - Generated {len(payments)} payments")
        return payments



