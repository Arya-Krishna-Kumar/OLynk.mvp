"""
Schema Detection Service
Auto-detects column types and analyzes CSV data quality
"""
import pandas as pd
import numpy as np
from typing import Dict, List, Any
from datetime import datetime
import json


def detect_type(series: pd.Series) -> str:
    """
    Detect the data type of a pandas Series
    
    Returns: 'string', 'int', 'float', 'date', 'categorical', or 'boolean'
    """
    # Count non-null values
    non_null_count = series.count()
    
    if non_null_count == 0:
        return 'string'  # Default to string if all nulls
    
    # Try to detect dates
    try:
        pd.to_datetime(series.dropna().head(10))
        return 'date'
    except:
        pass
    
    # Try to detect boolean
    unique_vals = series.dropna().unique()
    if len(unique_vals) <= 2 and all(val in [True, False, 'true', 'false', 'True', 'False', '0', '1', 0, 1] for val in unique_vals):
        return 'boolean'
    
    # Try to detect int
    try:
        pd.to_numeric(series.dropna(), errors='raise')
        # Check if it's actually int (no decimals)
        if (series.dropna().astype(str).str.contains(r'\.').sum() == 0):
            return 'int'
        else:
            return 'float'
    except:
        pass
    
    # Try to detect float
    try:
        pd.to_numeric(series.dropna(), errors='raise')
        return 'float'
    except:
        pass
    
    # Check if categorical (low cardinality string)
    if len(unique_vals) < 20 and non_null_count > 10:
        return 'categorical'
    
    # Default to string
    return 'string'


def analyze_column(series: pd.Series, column_name: str) -> Dict[str, Any]:
    """
    Analyze a single column and return schema information
    
    Returns:
    {
        'column_name': str,
        'detected_type': str,
        'null_count': int,
        'unique_count': int,
        'total_count': int,
        'null_percentage': float,
        'sample_values': List,
        'statistics': Dict (for numeric types)
    }
    """
    detected_type = detect_type(series)
    
    # Calculate statistics
    null_count = series.isnull().sum()
    unique_count = series.nunique()
    total_count = len(series)
    null_percentage = (null_count / total_count * 100) if total_count > 0 else 0
    
    # Get sample values (first 5 non-null values)
    sample_values = series.dropna().head(5).tolist()
    
    # Calculate type-specific statistics
    statistics = {}
    if detected_type in ['int', 'float']:
        numeric_series = pd.to_numeric(series, errors='coerce')
        statistics = {
            'min': float(numeric_series.min()) if not numeric_series.empty else None,
            'max': float(numeric_series.max()) if not numeric_series.empty else None,
            'mean': float(numeric_series.mean()) if not numeric_series.empty else None,
            'median': float(numeric_series.median()) if not numeric_series.empty else None,
            'std': float(numeric_series.std()) if not numeric_series.empty else None
        }
    
    return {
        'column_name': column_name,
        'detected_type': detected_type,
        'null_count': int(null_count),
        'unique_count': int(unique_count),
        'total_count': int(total_count),
        'null_percentage': round(null_percentage, 2),
        'sample_values': sample_values,
        'statistics': statistics
    }


def detect_schema(csv_data: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Detect schema for a CSV file
    
    Args:
        csv_data: List of dictionaries representing CSV rows
    
    Returns:
    {
        'columns': List[column_schema],
        'total_rows': int,
        'quality_score': float (0-1),
        'issues': List[str]
    }
    """
    if not csv_data:
        return {
            'columns': [],
            'total_rows': 0,
            'quality_score': 0.0,
            'issues': ['No data provided']
        }
    
    # Convert to DataFrame
    df = pd.DataFrame(csv_data)
    
    # Analyze each column
    columns = []
    issues = []
    
    for col_name in df.columns:
        column_info = analyze_column(df[col_name], col_name)
        columns.append(column_info)
        
        # Check for quality issues
        if column_info['null_percentage'] > 50:
            issues.append(f"Column '{col_name}' has {column_info['null_percentage']:.1f}% null values")
        
        if column_info['detected_type'] == 'string' and column_info['unique_count'] == column_info['total_count'] and column_info['total_count'] > 100:
            issues.append(f"Column '{col_name}' appears to be unique identifiers")
    
    # Calculate overall quality score (0-1)
    # Higher score = better quality
    quality_score = 1.0
    
    # Deduct points for high null percentages
    avg_null_pct = sum(col['null_percentage'] for col in columns) / len(columns) if columns else 0
    quality_score -= min(avg_null_pct / 100, 0.5)
    
    # Deduct points for duplicate column names
    column_names = [col['column_name'] for col in columns]
    duplicates = len(column_names) - len(set(column_names))
    quality_score -= duplicates * 0.1
    
    # Ensure score is between 0 and 1
    quality_score = max(0.0, min(1.0, quality_score))
    
    return {
        'columns': columns,
        'total_rows': len(df),
        'quality_score': round(quality_score, 2),
        'issues': issues
    }


def get_schema_summary(schema: Dict[str, Any]) -> str:
    """
    Generate a human-readable summary of the schema
    """
    if not schema or not schema.get('columns'):
        return "No schema data available"
    
    summary_lines = []
    summary_lines.append(f"Detected schema for {schema['total_rows']} rows:")
    summary_lines.append(f"Quality Score: {schema['quality_score']:.0%}")
    
    if schema.get('issues'):
        summary_lines.append("\nIssues detected:")
        for issue in schema['issues']:
            summary_lines.append(f"  - {issue}")
    
    summary_lines.append("\nColumn Details:")
    for col in schema['columns'][:10]:  # Show first 10 columns
        type_icon = {
            'int': '🔢',
            'float': '💰',
            'date': '📅',
            'string': '📝',
            'categorical': '📊',
            'boolean': '☑️'
        }.get(col['detected_type'], '❓')
        
        summary_lines.append(
            f"  {type_icon} {col['column_name']} ({col['detected_type']}) - "
            f"{col['null_percentage']:.1f}% nulls, {col['unique_count']} unique values"
        )
    
    return "\n".join(summary_lines)

