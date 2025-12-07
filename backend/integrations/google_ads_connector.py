"""
Google Ads Integration Connector
Handles order data from Google Ads conversions
"""
import requests
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from .base_connector import BaseConnector


class GoogleAdsConnector(BaseConnector):
    """Google Ads API connector for reading conversion/order data"""
    
    def __init__(self, tenant_id: str, credentials: Dict[str, Any]):
        super().__init__(tenant_id, credentials)
        self.client_id = credentials.get('client_id', '')
        self.client_secret = credentials.get('client_secret', '')
        self.refresh_token = credentials.get('refresh_token', '')
        self.customer_id = credentials.get('customer_id', '')
        self.access_token = None
        self.token_expires_at = None
    
    def _get_access_token(self) -> str:
        """Get or refresh OAuth access token"""
        if self.access_token and self.token_expires_at and datetime.now() < self.token_expires_at:
            return self.access_token
        
        try:
            response = requests.post(
                'https://oauth2.googleapis.com/token',
                data={
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'refresh_token': self.refresh_token,
                    'grant_type': 'refresh_token'
                }
            )
            response.raise_for_status()
            data = response.json()
            self.access_token = data['access_token']
            # Token expires in 1 hour, refresh 5 minutes early
            self.token_expires_at = datetime.now() + timedelta(seconds=data.get('expires_in', 3600) - 300)
            return self.access_token
        except Exception as e:
            print(f"Error getting Google Ads access token: {e}")
            raise
    
    def test_connection(self) -> bool:
        """Test if Google Ads connection is working"""
        try:
            token = self._get_access_token()
            response = requests.get(
                f'https://googleads.googleapis.com/v14/customers/{self.customer_id}',
                headers={'Authorization': f'Bearer {token}'}
            )
            response.raise_for_status()
            return True
        except:
            return False
    
    def fetch_orders(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """
        Fetch conversion/order data from Google Ads
        Note: This is a simplified implementation. Full Google Ads API requires more setup.
        """
        try:
            token = self._get_access_token()
            
            # Query conversions (which represent orders)
            query = """
                SELECT
                    conversion_action.name,
                    conversion_action.id,
                    conversion_action.type,
                    conversion_action.category,
                    segments.date,
                    metrics.conversions,
                    metrics.conversion_value
                FROM conversion_action
                WHERE segments.date >= '{since_date}'
                ORDER BY segments.date DESC
                LIMIT 1000
            """.format(
                since_date=since.strftime('%Y-%m-%d') if since else (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
            )
            
            response = requests.post(
                f'https://googleads.googleapis.com/v14/customers/{self.customer_id}/googleAds:searchStream',
                headers={
                    'Authorization': f'Bearer {token}',
                    'developer-token': self.credentials.get('developer_token', ''),
                    'Content-Type': 'application/json'
                },
                json={'query': query}
            )
            response.raise_for_status()
            
            orders = []
            for row in response.json().get('results', []):
                conversion = row.get('conversionAction', {})
                metrics = row.get('metrics', {})
                segments = row.get('segments', {})
                
                orders.append({
                    'order_id': f"ga_{conversion.get('id', '')}_{segments.get('date', '')}",
                    'order_number': str(conversion.get('id', '')),
                    'order_date': segments.get('date', datetime.now().isoformat()),
                    'total_amount': float(metrics.get('conversionValue', {}).get('micros', 0)) / 1000000,
                    'currency': 'USD',
                    'status': 'completed',
                    'metadata': {
                        'source': 'google_ads',
                        'conversion_type': conversion.get('type', ''),
                        'conversion_category': conversion.get('category', ''),
                        'conversions': metrics.get('conversions', 0),
                        'raw_data': row
                    }
                })
            
            return orders
        except Exception as e:
            print(f"Error fetching Google Ads orders: {e}")
            # Return empty list if API call fails (API setup might be incomplete)
            return []
    
    def fetch_payments(self, since: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Google Ads doesn't have direct payment data, return empty"""
        return []

