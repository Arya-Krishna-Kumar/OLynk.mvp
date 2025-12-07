"""
Sync Service - Polling-based sync DAGs for each integration source
This replaces Airflow/Prefect with a simple polling mechanism
"""
import asyncio
import threading
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from database import supabase
from services.etl_service import ETLService
from integrations.shopify_connector import ShopifyConnector
from integrations.razorpay_connector import RazorpayConnector
from integrations.google_ads_connector import GoogleAdsConnector
from integrations.shiprocket_connector import ShiprocketConnector
from integrations.tally_connector import TallyConnector
from integrations.csv_connector import CSVConnector


class SyncService:
    """Service for polling-based synchronization of integration sources"""

    def __init__(self):
        self.running = False
        self.sync_threads: Dict[str, threading.Thread] = {}
        self.sync_intervals: Dict[str, int] = {
            'shopify': 300,      # 5 minutes
            'razorpay': 300,     # 5 minutes
            'google_ads': 3600,  # 1 hour
            'shiprocket': 600,   # 10 minutes
            'tally': 1800,       # 30 minutes
            'csv_upload': 0      # Manual only
        }

    def get_connector(self, source_type: str, tenant_id: str, credentials: Dict[str, Any]):
        """Get connector instance for source type"""
        connectors = {
            'shopify': ShopifyConnector,
            'razorpay': RazorpayConnector,
            'google_ads': GoogleAdsConnector,
            'shiprocket': ShiprocketConnector,
            'tally': TallyConnector,
            'csv_upload': CSVConnector,
            'test': None,     # Will use TestConnector
        }

        # Use test connector if explicitly test OR test_mode true
        if source_type == 'test' or credentials.get('test_mode', False):
            from integrations.test_connector import TestConnector
            return TestConnector(tenant_id, credentials)

        connector_class = connectors.get(source_type)
        if not connector_class:
            raise ValueError(f"Unknown source type: {source_type}")

        return connector_class(tenant_id, credentials)

    def sync_integration(self, integration_id: str, tenant_id: str) -> Dict[str, Any]:
        """
        Sync a single integration
        """
        try:
            # Load integration
            integration = supabase.table("integrations").select("*").eq(
                "id", integration_id
            ).eq("tenant_id", tenant_id).execute()

            if not integration.data or len(integration.data) == 0:
                return {"success": False, "error": "Integration not found"}

            integration_data = integration.data[0]

            # --- unified field mapping ---
            source_type = (
                integration_data.get("source_type")
                or integration_data.get("integration_type")
                or "test"
            )

            credentials = {}
            if "config" in integration_data:
                credentials = integration_data["config"] or {}
            elif "credentials" in integration_data:
                credentials = integration_data["credentials"] or {}

            # Debug
            print(f"[DEBUG] Sync - Integration ID: {integration_id}")
            print(f"[DEBUG] Sync - Source type: {source_type}")
            print(f"[DEBUG] Sync - Credentials: {credentials}")

            # Detect last sync
            last_sync = integration_data.get("last_sync")
            since = None
            if last_sync:
                try:
                    # Handle both string and datetime objects
                    if isinstance(last_sync, str):
                        since = datetime.fromisoformat(last_sync.replace('Z', '+00:00'))
                    elif isinstance(last_sync, datetime):
                        since = last_sync
                    # Remove timezone for compatibility
                    if since and since.tzinfo:
                        since = since.replace(tzinfo=None)
                except Exception as e:
                    print(f"[DEBUG] Error parsing last_sync: {e}, using None")
                    since = None

            # Build connector
            connector = self.get_connector(source_type, tenant_id, credentials)

            # Debug connector config read
            if hasattr(connector, 'num_orders'):
                print(f"[DEBUG] Connector num_orders: {connector.num_orders}")
            if hasattr(connector, 'num_payments'):
                print(f"[DEBUG] Connector num_payments: {connector.num_payments}")

            # ETL
            etl = ETLService(tenant_id)

            # Orders
            orders = connector.fetch_orders(since)
            print(f"[DEBUG] Sync - Fetched {len(orders)} orders from connector")
            if orders:
                print(f"[DEBUG] Sync - Sample order: {orders[0] if orders else 'N/A'}")
            orders_result = etl.ingest_raw_orders(source_type, orders)
            print(f"[DEBUG] Sync - Orders ingestion result: ingested={orders_result.get('ingested')}, failed={orders_result.get('failed')}, errors={orders_result.get('errors', [])}")

            # Payments
            payments = connector.fetch_payments(since)
            print(f"[DEBUG] Sync - Fetched {len(payments)} payments from connector")
            if payments:
                print(f"[DEBUG] Sync - Sample payment: {payments[0] if payments else 'N/A'}")
            payments_result = etl.ingest_raw_payments(source_type, payments)
            print(f"[DEBUG] Sync - Payments ingestion result: ingested={payments_result.get('ingested')}, failed={payments_result.get('failed')}, errors={payments_result.get('errors', [])}")

            # Process
            processed_orders = etl.process_raw_orders()
            processed_payments = etl.process_raw_payments()

            # Update sync timestamp
            supabase.table("integrations").update({
                "last_sync": datetime.now().isoformat(),
                "sync_status": "success"
            }).eq("id", integration_id).execute()

            return {
                "success": True,
                "integration_id": integration_id,
                "source_type": source_type,
                "orders_ingested": orders_result.get("ingested", 0),
                "payments_ingested": payments_result.get("ingested", 0),
                "orders_processed": processed_orders.get("processed", 0),
                "payments_processed": processed_payments.get("processed", 0),
                "sync_time": datetime.now().isoformat()
            }

        except Exception as e:
            # Update status
            try:
                supabase.table("integrations").update({
                    "sync_status": "failed",
                    "last_sync": datetime.now().isoformat()
                }).eq("id", integration_id).execute()
            except:
                pass

            return {
                "success": False,
                "error": str(e),
                "integration_id": integration_id
            }

    # ---------- bulk sync + polling (unchanged) ----------
    def sync_all_integrations(self, tenant_id: Optional[str] = None) -> Dict[str, Any]:
        try:
            query = supabase.table("integrations").select("*").eq("is_active", True)
            if tenant_id:
                query = query.eq("tenant_id", tenant_id)
            integrations = query.execute()

            results = []
            for row in integrations.data:
                results.append(
                    self.sync_integration(row["id"], row["tenant_id"])
                )
            return {"success": True, "total": len(results), "results": results}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def start_polling(self, tenant_id: Optional[str] = None):
        if self.running:
            return
        self.running = True

        def poll_loop():
            while self.running:
                try:
                    query = supabase.table("integrations").select("*").eq("is_active", True)
                    if tenant_id:
                        query = query.eq("tenant_id", tenant_id)
                    integrations = query.execute()

                    for row in integrations.data:
                        source_type = row.get("source_type") or row.get("integration_type", "")
                        integration_id = row["id"]
                        tenant_val = row["tenant_id"]

                        interval = self.sync_intervals.get(source_type, 0)
                        if interval == 0:
                            continue

                        last_sync = row.get("last_sync")
                        if last_sync:
                            last_sync_dt = datetime.fromisoformat(last_sync.replace('Z', '+00:00'))
                            elapsed = (datetime.now() - last_sync_dt.replace(tzinfo=None)).total_seconds()
                            if elapsed < interval:
                                continue

                        try:
                            self.sync_integration(integration_id, tenant_val)
                        except Exception as e:
                            print("Polling sync error:", e)

                    threading.Event().wait(60)

                except Exception as e:
                    print("Polling loop error:", e)
                    threading.Event().wait(60)

        poll_thread = threading.Thread(target=poll_loop, daemon=True)
        poll_thread.start()
        self.sync_threads['main'] = poll_thread

    def stop_polling(self):
        self.running = False


# Singleton
_sync_service: Optional[SyncService] = None


def get_sync_service() -> SyncService:
    global _sync_service
    if _sync_service is None:
        _sync_service = SyncService()
    return _sync_service
