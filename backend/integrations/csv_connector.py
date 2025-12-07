"""
CSV Upload Integration Connector
Handles order and payment data from CSV file uploads
"""
import csv
import io
from typing import Dict, Any, List, Optional
from datetime import datetime
from .base_connector import BaseConnector


class CSVConnector(BaseConnector):
    """CSV connector for reading order and payment data from uploaded files"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.csv_content = credentials.get('csv_content', '')  # CSV file content as string
        self.csv_file_path = credentials.get('csv_file_path', '')  # Or file path
        self.mapping = credentials.get('mapping', {})  # Column mapping configuration
    
    def _read_csv(self) -> List[Dict[str, Any]]:
        """Read and parse CSV content"""
        try:
            if self.csv_file_path:
                with open(self.csv_file_path, 'r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
                    return list(reader)
            elif self.csv_content:
                reader = csv.DictReader(io.StringIO(self.csv_content))
                return list(reader)
            else:
                return []
        except Exception as e:
            print(f"Error reading CSV: {e}")
            return []
    
    def test_connection(self) -> bool:
        """Test if CSV can be read"""
        try:
            rows = self._read_csv()
            return len(rows) > 0
        except:
            return False
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch orders from CSV"""
        rows = self._read_csv()
        orders = []
        
        # Default column mappings (can be overridden via credentials.mapping)
        mapping = {
            'order_id': self.mapping.get('order_id', 'order_id'),
            'order_number': self.mapping.get('order_number', 'order_number'),
            'order_date': self.mapping.get('order_date', 'order_date'),
            'customer_email': self.mapping.get('customer_email', 'customer_email'),
            'total_amount': self.mapping.get('total_amount', 'total_amount'),
            'currency': self.mapping.get('currency', 'currency'),
            'status': self.mapping.get('status', 'status'),
        }
        
        for row in rows:
            # Map CSV columns to internal schema
            order_date_str = row.get(mapping['order_date'], '')
            try:
                # Try to parse date
                if order_date_str:
                    order_date = datetime.fromisoformat(order_date_str.replace('Z', '+00:00'))
                else:
                    order_date = datetime.now()
            except:
                order_date = datetime.now()
            
            # Filter by date if since is provided
            if since and order_date < since:
                continue
            
            orders.append({
                'order_id': row.get(mapping['order_id'], ''),
                'order_number': row.get(mapping['order_number'], row.get(mapping['order_id'], '')),
                'order_date': order_date.isoformat(),
                'customer_email': row.get(mapping['customer_email'], ''),
                'customer_name': row.get(mapping.get('customer_name', 'customer_name'), ''),
                'total_amount': float(row.get(mapping['total_amount'], 0) or 0),
                'currency': row.get(mapping['currency'], 'USD'),
                'status': row.get(mapping['status'], 'pending'),
                'metadata': {
                    'source': 'csv_upload',
                    'raw_data': row
                }
            })
        
        return orders
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch payments from CSV"""
        rows = self._read_csv()
        payments = []
        
        # Default column mappings for payments
        mapping = {
            'payment_id': self.mapping.get('payment_id', 'payment_id'),
            'order_id': self.mapping.get('order_id', 'order_id'),
            'amount': self.mapping.get('amount', 'amount'),
            'payment_date': self.mapping.get('payment_date', 'payment_date'),
            'payment_method': self.mapping.get('payment_method', 'payment_method'),
            'status': self.mapping.get('status', 'status'),
        }
        
        for row in rows:
            payment_date_str = row.get(mapping['payment_date'], '')
            try:
                if payment_date_str:
                    payment_date = datetime.fromisoformat(payment_date_str.replace('Z', '+00:00'))
                else:
                    payment_date = datetime.now()
            except:
                payment_date = datetime.now()
            
            # Filter by date if since is provided
            if since and payment_date < since:
                continue
            
            payments.append({
                'payment_id': row.get(mapping['payment_id'], ''),
                'order_id': row.get(mapping['order_id'], ''),
                'amount': float(row.get(mapping['amount'], 0) or 0),
                'currency': row.get(mapping.get('currency', 'currency'), 'USD'),
                'payment_method': row.get(mapping['payment_method'], ''),
                'payment_gateway': 'csv_upload',
                'status': row.get(mapping['status'], 'completed'),
                'payment_date': payment_date.isoformat(),
                'metadata': {
                    'source': 'csv_upload',
                    'raw_data': row
                }
            })
        
        return payments

