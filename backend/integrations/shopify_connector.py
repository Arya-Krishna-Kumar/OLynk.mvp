"""
Shopify Integration Connector
Handles OAuth flow, API client, and data synchronization
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import os
from .base_connector import BaseConnector

class ShopifyConnector(BaseConnector):
    """Shopify API connector for reading order data"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.shop_name = credentials.get('shop_name', '').replace('.myshopify.com', '')
        self.access_token = credentials.get('access_token', '')
        self.client_id = credentials.get('client_id') or os.getenv('SHOPIFY_CLIENT_ID', '')
        self.client_secret = credentials.get('client_secret') or os.getenv('SHOPIFY_CLIENT_SECRET', '')
        self.redirect_uri = credentials.get('redirect_uri') or os.getenv('SHOPIFY_REDIRECT_URI', 'http://localhost:8000/api/integrations/shopify/callback')
        
    def get_authorization_url(self, shop_name: str, scopes: List[str] = ['read_orders']) -> str:
        """
        Generate Shopify OAuth authorization URL
        
        Args:
            shop_name: Shopify shop name (e.g., 'my-store')
            scopes: List of API scopes to request
            
        Returns:
            Authorization URL for OAuth flow
        """
        if not shop_name:
            raise ValueError("Shop name is required")
        
        # Normalize shop name
        shop_name = shop_name.replace('.myshopify.com', '')
        shop_url = f"{shop_name}.myshopify.com"
        
        scope_string = ','.join(scopes)
        
        auth_url = (
            f"https://{shop_url}/admin/oauth/authorize?"
            f"client_id={self.client_id}&"
            f"scope={scope_string}&"
            f"redirect_uri={self.redirect_uri}"
        )
        
        return auth_url
    
    def exchange_code_for_token(self, shop_name: str, code: str) -> Dict[str, Any]:
        """
        Exchange authorization code for access token
        
        Args:
            shop_name: Shopify shop name
            code: Authorization code from OAuth callback
            
        Returns:
            Dictionary with access_token and other OAuth data
        """
        shop_name = shop_name.replace('.myshopify.com', '')
        shop_url = f"{shop_name}.myshopify.com"
        
        token_url = f"https://{shop_url}/admin/oauth/access_token"
        
        payload = {
            'client_id': self.client_id,
            'client_secret': self.client_secret,
            'code': code
        }
        
        try:
            response = requests.post(token_url, json=payload)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error exchanging code for token: {e}")
            raise
    
    def test_connection(self) -> bool:
        """Test if Shopify connection is working"""
        try:
            orders = self.get_orders(limit=1)
            return True
        except:
            return False
    
    def get_orders(
        self, 
        limit: int = 50,
        created_at_min: Optional[datetime] = None
    ) -> List[Dict[str, Any]]:
        """
        Fetch orders from Shopify
        
        Args:
            shop_name: Shopify shop name
            access_token: OAuth access token
            limit: Number of orders to fetch (max 250)
            created_at_min: Only fetch orders created after this date
            
        Returns:
            List of order dictionaries
        """
        shop_url = f"{self.shop_name}.myshopify.com"
        
        api_url = f"https://{shop_url}/admin/api/2024-01/orders.json"
        
        params = {
            'limit': min(limit, 250),
            'status': 'any'  # Get all orders (open, closed, cancelled)
        }
        
        if created_at_min:
            params['created_at_min'] = created_at_min.isoformat()
        
        headers = {
            'X-Shopify-Access-Token': self.access_token,
            'Content-Type': 'application/json'
        }
        
        try:
            response = requests.get(api_url, headers=headers, params=params)
            response.raise_for_status()
            data = response.json()
            return data.get('orders', [])
        except requests.exceptions.RequestException as e:
            print(f"Error fetching orders: {e}")
            raise
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Fetch orders from Shopify"""
        return self.get_orders(limit=250, created_at_min=since)
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Shopify payments are included in orders"""
        orders = self.fetch_orders(since)
        payments = []
        for order in orders:
            if order.get('financial_status') == 'paid':
                payments.append({
                    'payment_id': f"shopify_{order.get('id')}",
                    'order_id': str(order.get('id')),
                    'amount': float(order.get('total_price', 0)),
                    'currency': order.get('currency', 'USD'),
                    'payment_date': order.get('created_at'),
                    'status': 'completed',
                    'payment_method': order.get('payment_gateway_names', ['unknown'])[0] if order.get('payment_gateway_names') else 'unknown',
                    'raw_data': order
                })
        return payments
    
    def transform_order(self, shopify_order: Dict[str, Any]) -> Dict[str, Any]:
        """Transform Shopify order to internal schema"""
        return self.transform_order_to_internal_schema(shopify_order)
    
    def transform_order_to_internal_schema(self, shopify_order: Dict[str, Any]) -> Dict[str, Any]:
        """
        Transform Shopify order to internal analytics schema
        
        Args:
            shopify_order: Raw Shopify order data
            
        Returns:
            Transformed order data matching internal schema
        """
        # Extract financial data
        total_price = float(shopify_order.get('total_price', 0))
        subtotal = float(shopify_order.get('subtotal_price', 0))
        tax_amount = float(shopify_order.get('total_tax', 0))
        shipping_cost = float(shopify_order.get('total_shipping_price_set', {}).get('shop_money', {}).get('amount', 0))
        
        # Extract line items
        line_items = shopify_order.get('line_items', [])
        item_count = len(line_items)
        
        # Extract customer data
        customer = shopify_order.get('customer', {})
        customer_id = customer.get('id')
        customer_email = customer.get('email', '')
        
        # Extract date
        created_at = shopify_order.get('created_at', datetime.now().isoformat())
        
        # Transform to internal schema
        transformed = {
            'order_id': str(shopify_order.get('id', '')),
            'order_number': str(shopify_order.get('order_number', '')),
            'order_date': created_at,
            'customer_id': str(customer_id) if customer_id else '',
            'customer_email': customer_email,
            'total_amount': total_price,
            'subtotal': subtotal,
            'tax_amount': tax_amount,
            'shipping_cost': shipping_cost,
            'item_count': item_count,
            'currency': shopify_order.get('currency', 'USD'),
            'order_status': shopify_order.get('financial_status', 'pending'),
            'fulfillment_status': shopify_order.get('fulfillment_status'),
            'line_items': [
                {
                    'product_id': str(item.get('product_id', '')),
                    'variant_id': str(item.get('variant_id', '')),
                    'product_title': item.get('name', ''),
                    'quantity': item.get('quantity', 0),
                    'price': float(item.get('price', 0)),
                    'line_total': float(item.get('price', 0)) * int(item.get('quantity', 0))
                }
                for item in line_items
            ],
            'metadata': {
                'source': 'shopify',
                'shop_name': shopify_order.get('shopify_order_id', ''),
                'note': shopify_order.get('note', ''),
                'tags': shopify_order.get('tags', '')
            }
        }
        
        return transformed
    

