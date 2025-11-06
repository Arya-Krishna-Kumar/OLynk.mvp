"""
Shopify Integration Connector
Handles OAuth flow, API client, and data synchronization
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import os

class ShopifyConnector:
    """Shopify API connector for reading order data"""
    
    def __init__(self):
        # These should be set from environment or configuration
        self.client_id = os.getenv('SHOPIFY_CLIENT_ID', '')
        self.client_secret = os.getenv('SHOPIFY_CLIENT_SECRET', '')
        self.redirect_uri = os.getenv('SHOPIFY_REDIRECT_URI', 'http://localhost:8000/api/integrations/shopify/callback')
        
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
    
    def get_orders(
        self, 
        shop_name: str, 
        access_token: str, 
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
        shop_name = shop_name.replace('.myshopify.com', '')
        shop_url = f"{shop_name}.myshopify.com"
        
        api_url = f"https://{shop_url}/admin/api/2024-01/orders.json"
        
        params = {
            'limit': min(limit, 250),
            'status': 'any'  # Get all orders (open, closed, cancelled)
        }
        
        if created_at_min:
            params['created_at_min'] = created_at_min.isoformat()
        
        headers = {
            'X-Shopify-Access-Token': access_token,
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
    
    def sync_orders(
        self,
        shop_name: str,
        access_token: str,
        last_sync_date: Optional[datetime] = None
    ) -> Dict[str, Any]:
        """
        Synchronize orders from Shopify
        
        Args:
            shop_name: Shopify shop name
            access_token: OAuth access token
            last_sync_date: Last successful sync timestamp (to only get new orders)
            
        Returns:
            Dictionary with sync results including order count and transformed data
        """
        try:
            # Fetch orders
            orders = self.get_orders(
                shop_name=shop_name,
                access_token=access_token,
                limit=250,
                created_at_min=last_sync_date
            )
            
            # Transform orders to internal schema
            transformed_orders = [
                self.transform_order_to_internal_schema(order)
                for order in orders
            ]
            
            return {
                'success': True,
                'order_count': len(transformed_orders),
                'orders': transformed_orders,
                'sync_date': datetime.now().isoformat()
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'order_count': 0,
                'orders': []
            }
    
    def test_connection(self, shop_name: str, access_token: str) -> bool:
        """
        Test if Shopify connection is working
        
        Args:
            shop_name: Shopify shop name
            access_token: OAuth access token
            
        Returns:
            True if connection is successful
        """
        try:
            orders = self.get_orders(shop_name, access_token, limit=1)
            return True
        except:
            return False

