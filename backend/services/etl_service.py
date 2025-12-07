"""
ETL Service - Handles data ingestion and transformation
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from database import supabase
import uuid


class ETLService:
    """Service for Extract, Transform, Load operations"""
    
    def __init__(self, tenant_id: str):
        """
        Initialize ETL service.
        
        Args:
            tenant_id: Tenant ID for multi-tenant isolation
        """
        self.tenant_id = tenant_id
        if not supabase:
            raise ValueError("Supabase client not initialized")
    
    def ingest_raw_orders(self, source_type: str, orders: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Ingest raw orders into raw_orders table.
        
        Args:
            source_type: Source type (shopify, razorpay, etc.)
            orders: List of raw order dictionaries
            
        Returns:
            Dictionary with ingestion results
        """
        ingested = 0
        failed = 0
        errors = []
        
        print(f"[DEBUG] ETL - Ingesting {len(orders)} orders for source_type={source_type}, tenant_id={self.tenant_id}")
        
        if not orders:
            print(f"[DEBUG] ETL - No orders to ingest!")
            return {
                "success": True,
                "ingested": 0,
                "failed": 0,
                "errors": ["No orders provided"]
            }
        
        for i, order in enumerate(orders):
            try:
                source_id = str(order.get('id', order.get('order_id', str(uuid.uuid4()))))
                
                print(f"[DEBUG] ETL - Processing order {i+1}/{len(orders)}: source_id={source_id}")
                
                # Check if already exists
                existing = supabase.table("raw_orders").select("id").eq(
                    "tenant_id", self.tenant_id
                ).eq("source_type", source_type).eq("source_id", source_id).execute()
                
                if existing.data and len(existing.data) > 0:
                    # Update existing
                    result = supabase.table("raw_orders").update({
                        "raw_data": order,
                        "ingestion_status": "pending",
                        "ingested_at": datetime.now().isoformat()
                    }).eq("id", existing.data[0]["id"]).execute()
                    print(f"[DEBUG] ETL - Updated existing order {source_id}")
                    ingested += 1
                else:
                    # Insert new
                    insert_data = {
                        "tenant_id": self.tenant_id,
                        "source_type": source_type,
                        "source_id": source_id,
                        "raw_data": order,
                        "ingestion_status": "pending"
                    }
                    print(f"[DEBUG] ETL - Inserting order {i+1}: tenant_id={self.tenant_id}, source_type={source_type}, source_id={source_id}")
                    try:
                        result = supabase.table("raw_orders").insert(insert_data).execute()
                        if result.data and len(result.data) > 0:
                            print(f"[DEBUG] ETL - Insert successful: {result.data[0]['id']}")
                            ingested += 1
                        else:
                            print(f"[ERROR] ETL - Insert returned no data!")
                            failed += 1
                            errors.append(f"Order {i+1} insert returned no data")
                    except Exception as insert_error:
                        print(f"[ERROR] ETL - Insert failed for order {i+1}: {insert_error}")
                        print(f"[ERROR] ETL - Insert data was: {insert_data}")
                        import traceback
                        traceback.print_exc()
                        failed += 1
                        errors.append(f"Order {i+1} insert failed: {str(insert_error)}")
            except Exception as e:
                failed += 1
                error_msg = f"Order {i+1}: {str(e)}"
                errors.append(error_msg)
                print(f"[ERROR] ETL - Failed to ingest order {i+1}: {e}")
                import traceback
                traceback.print_exc()
        
        print(f"[DEBUG] ETL - Ingestion complete: {ingested} ingested, {failed} failed")
        return {
            "success": True,
            "ingested": ingested,
            "failed": failed,
            "errors": errors
        }
    
    def ingest_raw_payments(self, source_type: str, payments: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Ingest raw payments into raw_payments table.
        
        Args:
            source_type: Source type (razorpay, shopify, etc.)
            payments: List of raw payment dictionaries
            
        Returns:
            Dictionary with ingestion results
        """
        ingested = 0
        failed = 0
        errors = []
        
        print(f"[DEBUG] ETL - Ingesting {len(payments)} payments for source_type={source_type}, tenant_id={self.tenant_id}")
        
        if not payments:
            print(f"[DEBUG] ETL - No payments to ingest!")
            return {
                "success": True,
                "ingested": 0,
                "failed": 0,
                "errors": ["No payments provided"]
            }
        
        for i, payment in enumerate(payments):
            try:
                source_id = str(payment.get('id', payment.get('payment_id', str(uuid.uuid4()))))
                
                print(f"[DEBUG] ETL - Processing payment {i+1}/{len(payments)}: source_id={source_id}")
                
                # Check if already exists
                existing = supabase.table("raw_payments").select("id").eq(
                    "tenant_id", self.tenant_id
                ).eq("source_type", source_type).eq("source_id", source_id).execute()
                
                if existing.data and len(existing.data) > 0:
                    # Update existing
                    result = supabase.table("raw_payments").update({
                        "raw_data": payment,
                        "ingestion_status": "pending",
                        "ingested_at": datetime.now().isoformat()
                    }).eq("id", existing.data[0]["id"]).execute()
                    print(f"[DEBUG] ETL - Updated existing payment {source_id}")
                    ingested += 1
                else:
                    # Insert new
                    insert_data = {
                        "tenant_id": self.tenant_id,
                        "source_type": source_type,
                        "source_id": source_id,
                        "raw_data": payment,
                        "ingestion_status": "pending"
                    }
                    print(f"[DEBUG] ETL - Inserting payment {i+1}: tenant_id={self.tenant_id}, source_type={source_type}, source_id={source_id}")
                    try:
                        result = supabase.table("raw_payments").insert(insert_data).execute()
                        if result.data and len(result.data) > 0:
                            print(f"[DEBUG] ETL - Payment insert successful: {result.data[0]['id']}")
                            ingested += 1
                        else:
                            print(f"[ERROR] ETL - Payment insert returned no data!")
                            failed += 1
                            errors.append(f"Payment {i+1} insert returned no data")
                    except Exception as insert_error:
                        print(f"[ERROR] ETL - Payment insert failed for payment {i+1}: {insert_error}")
                        print(f"[ERROR] ETL - Insert data was: {insert_data}")
                        import traceback
                        traceback.print_exc()
                        failed += 1
                        errors.append(f"Payment {i+1} insert failed: {str(insert_error)}")
            except Exception as e:
                failed += 1
                error_msg = f"Payment {i+1}: {str(e)}"
                errors.append(error_msg)
                print(f"[ERROR] ETL - Failed to ingest payment {i+1}: {e}")
                import traceback
                traceback.print_exc()
        
        print(f"[DEBUG] ETL - Payment ingestion complete: {ingested} ingested, {failed} failed")
        return {
            "success": True,
            "ingested": ingested,
            "failed": failed,
            "errors": errors
        }
    
    def process_raw_orders(self) -> Dict[str, Any]:
        """
        Process pending raw orders and transform them into orders table.
        This is where the ETL transformation happens.
        
        Returns:
            Dictionary with processing results
        """
        processed = 0
        failed = 0
        errors = []
        
        try:
            # Get pending raw orders for this tenant
            raw_orders = supabase.table("raw_orders").select("*").eq(
                "tenant_id", self.tenant_id
            ).eq("ingestion_status", "pending").limit(100).execute()
            
            for raw_order in raw_orders.data:
                try:
                    raw_data = raw_order["raw_data"]
                    source_type = raw_order["source_type"]
                    
                    # Transform based on source type
                    transformed = self._transform_order(raw_data, source_type)
                    
                    # Insert or update in orders table
                    order_number = transformed.get("order_number", transformed.get("order_id", ""))
                    
                    existing = supabase.table("orders").select("id").eq(
                        "tenant_id", self.tenant_id
                    ).eq("order_number", order_number).execute()
                    
                    order_data = {
                        "tenant_id": self.tenant_id,
                        "order_number": order_number,
                        "order_date": transformed.get("order_date", datetime.now().isoformat()),
                        "customer_id": transformed.get("customer_id"),
                        "customer_email": transformed.get("customer_email"),
                        "customer_name": transformed.get("customer_name"),
                        "total_amount": transformed.get("total_amount", 0),
                        "subtotal": transformed.get("subtotal"),
                        "tax_amount": transformed.get("tax_amount", 0),
                        "shipping_cost": transformed.get("shipping_cost", 0),
                        "discount_amount": transformed.get("discount_amount", 0),
                        "currency": transformed.get("currency", "USD"),
                        "status": transformed.get("status", "pending"),
                        "fulfillment_status": transformed.get("fulfillment_status"),
                        "payment_status": transformed.get("payment_status"),
                        "source_type": source_type,
                        "source_order_id": transformed.get("order_id"),
                        "metadata": transformed.get("metadata", {})
                    }
                    
                    if existing.data and len(existing.data) > 0:
                        supabase.table("orders").update(order_data).eq(
                            "id", existing.data[0]["id"]
                        ).execute()
                    else:
                        supabase.table("orders").insert(order_data).execute()
                    
                    # Mark raw order as processed
                    supabase.table("raw_orders").update({
                        "ingestion_status": "processed"
                    }).eq("id", raw_order["id"]).execute()
                    
                    processed += 1
                except Exception as e:
                    failed += 1
                    errors.append(f"Order {raw_order.get('id')}: {str(e)}")
                    # Mark as failed
                    supabase.table("raw_orders").update({
                        "ingestion_status": "failed",
                        "ingestion_error": str(e)
                    }).eq("id", raw_order["id"]).execute()
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "processed": processed,
                "failed": failed
            }
        
        return {
            "success": True,
            "processed": processed,
            "failed": failed,
            "errors": errors
        }
    
    def process_raw_payments(self) -> Dict[str, Any]:
        """
        Process pending raw payments and transform them into payments table.
        
        Returns:
            Dictionary with processing results
        """
        processed = 0
        failed = 0
        errors = []
        
        try:
            # Get pending raw payments for this tenant
            raw_payments = supabase.table("raw_payments").select("*").eq(
                "tenant_id", self.tenant_id
            ).eq("ingestion_status", "pending").limit(100).execute()
            
            for raw_payment in raw_payments.data:
                try:
                    raw_data = raw_payment["raw_data"]
                    source_type = raw_payment["source_type"]
                    
                    # Transform based on source type
                    transformed = self._transform_payment(raw_data, source_type)
                    
                    # Insert or update in payments table
                    payment_id = transformed.get("payment_id", "")
                    
                    existing = supabase.table("payments").select("id").eq(
                        "tenant_id", self.tenant_id
                    ).eq("payment_id", payment_id).execute()
                    
                    payment_data = {
                        "tenant_id": self.tenant_id,
                        "payment_id": payment_id,
                        "order_number": transformed.get("order_number"),
                        "amount": transformed.get("amount", 0),
                        "currency": transformed.get("currency", "USD"),
                        "payment_method": transformed.get("payment_method"),
                        "payment_gateway": transformed.get("payment_gateway"),
                        "status": transformed.get("status", "pending"),
                        "transaction_id": transformed.get("transaction_id"),
                        "payment_date": transformed.get("payment_date", datetime.now().isoformat()),
                        "source_type": source_type,
                        "source_payment_id": transformed.get("payment_id"),
                        "metadata": transformed.get("metadata", {})
                    }
                    
                    if existing.data and len(existing.data) > 0:
                        supabase.table("payments").update(payment_data).eq(
                            "id", existing.data[0]["id"]
                        ).execute()
                    else:
                        supabase.table("payments").insert(payment_data).execute()
                    
                    # Mark raw payment as processed
                    supabase.table("raw_payments").update({
                        "ingestion_status": "processed"
                    }).eq("id", raw_payment["id"]).execute()
                    
                    processed += 1
                except Exception as e:
                    failed += 1
                    errors.append(f"Payment {raw_payment.get('id')}: {str(e)}")
                    # Mark as failed
                    supabase.table("raw_payments").update({
                        "ingestion_status": "failed",
                        "ingestion_error": str(e)
                    }).eq("id", raw_payment["id"]).execute()
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "processed": processed,
                "failed": failed
            }
        
        return {
            "success": True,
            "processed": processed,
            "failed": failed,
            "errors": errors
        }
    
    def _transform_order(self, raw_data: Dict[str, Any], source_type: str) -> Dict[str, Any]:
        """Transform raw order data to internal schema"""
        # This is a simplified transformer. In production, you'd have source-specific transformers.
        return {
            "order_id": raw_data.get("order_id", ""),
            "order_number": raw_data.get("order_number", raw_data.get("order_id", "")),
            "order_date": raw_data.get("order_date", datetime.now().isoformat()),
            "customer_id": raw_data.get("customer_id"),
            "customer_email": raw_data.get("customer_email"),
            "customer_name": raw_data.get("customer_name"),
            "total_amount": raw_data.get("total_amount", 0),
            "subtotal": raw_data.get("subtotal"),
            "tax_amount": raw_data.get("tax_amount", 0),
            "shipping_cost": raw_data.get("shipping_cost", 0),
            "discount_amount": raw_data.get("discount_amount", 0),
            "currency": raw_data.get("currency", "USD"),
            "status": raw_data.get("status", "pending"),
            "fulfillment_status": raw_data.get("fulfillment_status"),
            "payment_status": raw_data.get("payment_status"),
            "metadata": raw_data.get("metadata", {})
        }
    
    def _transform_payment(self, raw_data: Dict[str, Any], source_type: str) -> Dict[str, Any]:
        """Transform raw payment data to internal schema"""
        return {
            "payment_id": raw_data.get("payment_id", ""),
            "order_id": raw_data.get("order_id"),
            "order_number": raw_data.get("order_number"),
            "amount": raw_data.get("amount", 0),
            "currency": raw_data.get("currency", "USD"),
            "payment_method": raw_data.get("payment_method"),
            "payment_gateway": raw_data.get("payment_gateway"),
            "status": raw_data.get("status", "pending"),
            "transaction_id": raw_data.get("transaction_id"),
            "payment_date": raw_data.get("payment_date", datetime.now().isoformat()),
            "metadata": raw_data.get("metadata", {})
        }

