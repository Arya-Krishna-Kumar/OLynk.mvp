"""
Forecasting Service
Time series forecasting using Prophet and customer segmentation using KMeans
"""
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np
from datetime import datetime, timedelta


def load_csv_from_analytics(analytics_rows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Extract CSV row data from analytics_data table format
    
    Args:
        analytics_rows: List of rows from analytics_data table
        
    Returns:
        List of actual CSV row dictionaries
    """
    csv_data = []
    for row in analytics_rows:
        metadata = row.get('metadata', {})
        row_data = metadata.get('row_data', {})
        if row_data and isinstance(row_data, dict):
            csv_data.append(row_data)
    return csv_data

try:
    from prophet import Prophet
    PROPHET_AVAILABLE = True
except ImportError:
    print("Prophet not available, install with: pip install prophet")
    PROPHET_AVAILABLE = False

try:
    from sklearn.cluster import KMeans
    SKLEARN_AVAILABLE = True
except ImportError:
    print("Scikit-learn not available, install with: pip install scikit-learn")
    SKLEARN_AVAILABLE = False


def generate_forecast(
    data: List[Dict[str, Any]],
    metric_column: str,
    date_column: Optional[str] = None,
    periods: int = 30
) -> Dict[str, Any]:
    """Generate time series forecast using Prophet"""
    if not PROPHET_AVAILABLE:
        return generate_simple_forecast(data, metric_column, periods)
    
    try:
        df = pd.DataFrame(data)
        
        # Prepare dates and values
        if date_column and date_column in df.columns:
            df['ds'] = pd.to_datetime(df[date_column])
        else:
            df['ds'] = pd.date_range(start='2023-01-01', periods=len(df), freq='D')
        
        df['y'] = pd.to_numeric(df[metric_column], errors='coerce')
        df = df.dropna(subset=['y'])
        
        if len(df) < 3:
            return generate_simple_forecast(data, metric_column, periods)
        
        # Fit Prophet model
        model = Prophet(
            yearly_seasonality=False,
            weekly_seasonality=True,
            daily_seasonality=False,
            seasonality_mode='additive',
            interval_width=0.8
        )
        model.fit(df)
        
        # Generate forecast
        future = model.make_future_dataframe(periods=periods)
        forecast = model.predict(future)
        
        # Extract forecast data
        forecast_data = []
        for i in range(len(future)):
            row = forecast.iloc[i]
            forecast_data.append({
                'date': row['ds'].isoformat(),
                'value': float(row['yhat']),
                'lower': float(row['yhat_lower']),
                'upper': float(row['yhat_upper'])
            })
        
        # Calculate trend
        historical_values = df['y'].values
        first_avg = np.mean(historical_values[:len(historical_values)//3])
        last_avg = np.mean(historical_values[-len(historical_values)//3:])
        
        trend_direction = 'up' if last_avg > first_avg * 1.05 else 'down' if last_avg < first_avg * 0.95 else 'stable'
        trend_strength = abs((last_avg - first_avg) / first_avg * 100) if first_avg > 0 else 0
        
        # Confidence interval
        last_forecast = forecast.tail(periods)
        confidence_interval = {
            'lower': float(last_forecast['yhat_lower'].mean()),
            'upper': float(last_forecast['yhat_upper'].mean())
        }
        
        # Model metrics
        errors = historical_values - forecast.head(len(historical_values))['yhat'].values
        mae = float(np.mean(np.abs(errors)))
        rmse = float(np.sqrt(np.mean(errors ** 2)))
        
        return {
            'forecast_data': forecast_data,
            'confidence_interval': confidence_interval,
            'trend': {'direction': trend_direction, 'strength': round(trend_strength, 2)},
            'seasonality': True,
            'model_metrics': {'mae': round(mae, 2), 'rmse': round(rmse, 2)},
            'model_type': 'prophet'
        }
        
    except Exception as e:
        print(f"Prophet forecast error: {e}")
        return generate_simple_forecast(data, metric_column, periods)


def generate_simple_forecast(data: List[Dict[str, Any]], metric_column: str, periods: int) -> Dict[str, Any]:
    """Simple linear forecast as fallback"""
    df = pd.DataFrame(data)
    df['value'] = pd.to_numeric(df[metric_column], errors='coerce')
    df = df.dropna(subset=['value'])
    
    if len(df) < 2:
        return {
            'forecast_data': [],
            'confidence_interval': {'lower': 0, 'upper': 0},
            'trend': {'direction': 'stable', 'strength': 0},
            'seasonality': False,
            'model_metrics': {'mae': 0, 'rmse': 0},
            'model_type': 'linear'
        }
    
    # Simple linear regression
    x = np.arange(len(df))
    y = df['value'].values
    slope = np.polyfit(x, y, 1)[0]
    std_dev = np.std(y)
    
    # Generate forecast
    future_x = np.arange(len(df), len(df) + periods)
    future_y = slope * future_x + np.mean(y)
    
    last_date = datetime.now()
    forecast_data = []
    
    for i, value in enumerate(future_y):
        forecast_date = last_date + timedelta(days=i+1)
        forecast_data.append({
            'date': forecast_date.isoformat(),
            'value': float(value),
            'lower': float(value - std_dev),
            'upper': float(value + std_dev)
        })
    
    trend_direction = 'up' if slope > 0.1 else 'down' if slope < -0.1 else 'stable'
    
    return {
        'forecast_data': forecast_data,
        'confidence_interval': {'lower': float(np.mean(future_y) - std_dev), 'upper': float(np.mean(future_y) + std_dev)},
        'trend': {'direction': trend_direction, 'strength': round(abs(slope) * 10, 2)},
        'seasonality': False,
        'model_metrics': {'mae': round(std_dev, 2), 'rmse': round(std_dev * 1.2, 2)},
        'model_type': 'linear'
    }


def segment_customers(
    data: List[Dict[str, Any]],
    features: List[str],
    n_clusters: int = 3
) -> Dict[str, Any]:
    """Segment customers using KMeans clustering"""
    if not SKLEARN_AVAILABLE:
        return {'segments': [], 'model_metrics': {}}
    
    try:
        df = pd.DataFrame(data)
        
        # Check if features exist in dataframe
        available_features = [f for f in features if f in df.columns]
        
        if not available_features:
            return {
                'segments': [],
                'model_metrics': {},
                'error': f'None of the requested features {features} found in data. Available columns: {list(df.columns)[:10]}'
            }
        
        # Select only numeric features
        feature_data = df[available_features].select_dtypes(include=[np.number])
        
        # Remove columns with no valid data
        feature_data = feature_data.dropna(axis=1, how='all')
        
        if len(feature_data.columns) == 0:
            return {
                'segments': [],
                'model_metrics': {},
                'error': 'No numeric features available for clustering'
            }
        
        if len(feature_data) < n_clusters:
            return {
                'segments': [],
                'model_metrics': {},
                'error': f'Not enough data points ({len(feature_data)}) for {n_clusters} clusters. Need at least {n_clusters} rows.'
            }
        
        # Normalize and cluster
        feature_data_normalized = (feature_data - feature_data.mean()) / feature_data.std()
        feature_data_normalized = feature_data_normalized.fillna(0)
        
        # Check if we have valid data after normalization
        if feature_data_normalized.empty or len(feature_data_normalized.columns) == 0:
            return {
                'segments': [],
                'model_metrics': {},
                'error': 'No valid numeric data after normalization'
            }
        
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        clusters = kmeans.fit_predict(feature_data_normalized)
        
        # Analyze segments
        df['cluster'] = clusters
        segments = []
        
        for i in range(n_clusters):
            cluster_data = df[df['cluster'] == i]
            if len(cluster_data) == 0:
                continue
                
            characteristics = {}
            for feature in available_features:
                if feature in cluster_data.columns:
                    try:
                        numeric_values = pd.to_numeric(cluster_data[feature], errors='coerce').dropna()
                        if len(numeric_values) > 0:
                            characteristics[feature] = {
                                'mean': float(numeric_values.mean()),
                                'median': float(numeric_values.median())
                            }
                    except:
                        pass
            
            segment_name = f"Segment {i+1}"
            if 'revenue' in characteristics or 'total_spent' in characteristics:
                char_key = 'revenue' if 'revenue' in characteristics else 'total_spent'
                if characteristics[char_key]['mean'] > df[char_key].mean():
                    segment_name = "High Value"
                elif characteristics[char_key]['mean'] < df[char_key].mean() * 0.5:
                    segment_name = "Low Value"
                else:
                    segment_name = "Medium Value"
            
            segments.append({
                'name': segment_name,
                'size': len(cluster_data),
                'percentage': round(len(cluster_data) / len(df) * 100, 1),
                'characteristics': characteristics,
                'customer_ids': cluster_data.index.tolist()[:10]
            })
        
        return {
            'segments': segments,
            'model_metrics': {'inertia': round(float(kmeans.inertia_), 2), 'n_clusters': n_clusters}
        }
        
    except Exception as e:
        print(f"Clustering error: {e}")
        import traceback
        traceback.print_exc()
        return {'segments': [], 'model_metrics': {}, 'error': str(e)}
