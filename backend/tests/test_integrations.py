"""
Comprehensive Integration Testing Suite
Tests all connectors, ETL pipeline, and data flow
"""
import sys
import os
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from integrations.test_connector import TestConnector
from integrations.shopify_connector import ShopifyConnector
from integrations.razorpay_connector import RazorpayConnector
from integrations.google_ads_connector import GoogleAdsConnector
from integrations.shiprocket_connector import ShiprocketConnector
from integrations.tally_connector import TallyConnector
from integrations.csv_connector import CSVConnector
from services.etl_service import ETLService
from services.sync_service import SyncService
from services.auth_service import AuthService
from database import supabase
from datetime import datetime
import json


def test_test_connector():
    """Test the test/mock connector"""
    print("\n" + "="*60)
    print("TEST 1: Test Connector (Mock Data)")
    print("="*60)
    
    try:
        connector = TestConnector(
            tenant_id="test-tenant-id",
            credentials={
                "test_mode": True,
                "source_type": "test",
                "num_orders": 5,
                "num_payments": 3
            }
        )
        
        # Test connection
        assert connector.test_connection() == True, "Connection test failed"
        print("✅ Connection test passed")
        
        # Test fetch orders
        orders = connector.fetch_orders()
        assert len(orders) == 5, f"Expected 5 orders, got {len(orders)}"
        print(f"✅ Fetched {len(orders)} orders")
        
        # Test fetch payments
        payments = connector.fetch_payments()
        assert len(payments) == 3, f"Expected 3 payments, got {len(payments)}"
        print(f"✅ Fetched {len(payments)} payments")
        
        # Verify order structure
        if orders:
            order = orders[0]
            required_fields = ['order_id', 'order_number', 'order_date', 'total_amount']
            for field in required_fields:
                assert field in order, f"Missing field: {field}"
            print("✅ Order structure is correct")
        
        print("✅ Test Connector: ALL TESTS PASSED")
        return True
    except Exception as e:
        print(f"❌ Test Connector FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_connector_initialization():
    """Test that all connectors can be initialized"""
    print("\n" + "="*60)
    print("TEST 2: Connector Initialization")
    print("="*60)
    
    connectors_to_test = [
        ("TestConnector", TestConnector, {"test_mode": True, "num_orders": 1}),
        ("ShopifyConnector", ShopifyConnector, {"shop_name": "test", "access_token": "test"}),
        ("RazorpayConnector", RazorpayConnector, {"key_id": "test", "key_secret": "test"}),
        ("GoogleAdsConnector", GoogleAdsConnector, {"client_id": "test", "client_secret": "test", "refresh_token": "test", "customer_id": "test"}),
        ("ShiprocketConnector", ShiprocketConnector, {"email": "test", "password": "test"}),
        ("TallyConnector", TallyConnector, {"api_url": "http://test.com", "api_key": "test", "company_name": "test"}),
        ("CSVConnector", CSVConnector, {"csv_content": "col1,col2\nval1,val2"}),
    ]
    
    passed = 0
    failed = 0
    
    for name, connector_class, credentials in connectors_to_test:
        try:
            connector = connector_class("test-tenant-id", credentials)
            print(f"✅ {name}: Initialized successfully")
            passed += 1
        except Exception as e:
            print(f"❌ {name}: Failed to initialize - {e}")
            failed += 1
    
    print(f"\n✅ Initialization: {passed} passed, {failed} failed")
    return failed == 0


def test_etl_service():
    """Test ETL service functionality"""
    print("\n" + "="*60)
    print("TEST 3: ETL Service")
    print("="*60)
    
    if not supabase:
        print("⚠️  Supabase not configured - skipping ETL tests")
        return True
    
    try:
        # Use test tenant
        tenant_id = "test-tenant-id"
        etl = ETLService(tenant_id)
        
        # Test data ingestion
        test_orders = [
            {
                "id": "test-order-1",
                "order_id": "ORD-001",
                "order_number": "ORD-001",
                "order_date": datetime.now().isoformat(),
                "total_amount": 100.0,
                "status": "completed"
            }
        ]
        
        result = etl.ingest_raw_orders("test", test_orders)
        assert result["success"] == True, "Ingestion failed"
        assert result["ingested"] > 0, "No orders ingested"
        print(f"✅ Ingested {result['ingested']} raw orders")
        
        # Test processing
        process_result = etl.process_raw_orders()
        print(f"✅ Processed {process_result.get('processed', 0)} orders")
        
        print("✅ ETL Service: ALL TESTS PASSED")
        return True
    except Exception as e:
        print(f"❌ ETL Service FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_sync_service():
    """Test sync service"""
    print("\n" + "="*60)
    print("TEST 4: Sync Service")
    print("="*60)
    
    try:
        sync_service = SyncService()
        
        # Test connector retrieval
        test_connector = sync_service.get_connector(
            "test",
            "test-tenant-id",
            {"test_mode": True, "num_orders": 1}
        )
        assert test_connector is not None, "Failed to get test connector"
        print("✅ Connector retrieval works")
        
        # Test connection
        assert test_connector.test_connection() == True, "Connection test failed"
        print("✅ Sync service connector connection works")
        
        print("✅ Sync Service: ALL TESTS PASSED")
        return True
    except Exception as e:
        print(f"❌ Sync Service FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_data_flow():
    """Test complete data flow"""
    print("\n" + "="*60)
    print("TEST 5: Complete Data Flow")
    print("="*60)
    
    if not supabase:
        print("⚠️  Supabase not configured - skipping data flow tests")
        return True
    
    try:
        tenant_id = "test-tenant-id"
        
        # Step 1: Create connector
        connector = TestConnector(
            tenant_id=tenant_id,
            credentials={"test_mode": True, "num_orders": 3, "num_payments": 2}
        )
        print("✅ Step 1: Connector created")
        
        # Step 2: Fetch data
        orders = connector.fetch_orders()
        payments = connector.fetch_payments()
        print(f"✅ Step 2: Fetched {len(orders)} orders, {len(payments)} payments")
        
        # Step 3: Ingest raw data
        etl = ETLService(tenant_id)
        orders_result = etl.ingest_raw_orders("test", orders)
        payments_result = etl.ingest_raw_payments("test", payments)
        print(f"✅ Step 3: Ingested {orders_result['ingested']} orders, {payments_result['ingested']} payments")
        
        # Step 4: Process raw data
        process_orders = etl.process_raw_orders()
        process_payments = etl.process_raw_payments()
        print(f"✅ Step 4: Processed {process_orders.get('processed', 0)} orders, {process_payments.get('processed', 0)} payments")
        
        print("✅ Data Flow: ALL TESTS PASSED")
        return True
    except Exception as e:
        print(f"❌ Data Flow FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False


def run_all_tests():
    """Run all tests"""
    print("\n" + "="*60)
    print("COMPREHENSIVE INTEGRATION TEST SUITE")
    print("="*60)
    
    tests = [
        ("Test Connector", test_test_connector),
        ("Connector Initialization", test_connector_initialization),
        ("ETL Service", test_etl_service),
        ("Sync Service", test_sync_service),
        ("Data Flow", test_data_flow),
    ]
    
    results = []
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"❌ {name} crashed: {e}")
            results.append((name, False))
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status}: {name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
    
    return passed == total


if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)

