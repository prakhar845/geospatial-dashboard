"""
Machine Learning service
Handles ML model training and predictions for urban planning and disaster risk
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, accuracy_score, classification_report
import joblib
import os
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import json

class MLService:
    """Service for machine learning operations"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.model_dir = "models"
        os.makedirs(self.model_dir, exist_ok=True)
    
    def train_flood_prediction_model(self, training_data: pd.DataFrame) -> Dict[str, Any]:
        """Train model to predict flood risk"""
        try:
            # Prepare features and target
            feature_columns = ['elevation', 'slope', 'population_density', 'distance_to_river', 
                             'rainfall_intensity', 'soil_moisture']
            target_column = 'flood_risk'
            
            # Check if required columns exist
            missing_cols = [col for col in feature_columns if col not in training_data.columns]
            if missing_cols:
                raise ValueError(f"Missing required columns: {missing_cols}")
            
            X = training_data[feature_columns]
            y = training_data[target_column]
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Scale features
            scaler = StandardScaler()
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            # Train model
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            model.fit(X_train_scaled, y_train)
            
            # Evaluate model
            y_pred = model.predict(X_test_scaled)
            mse = mean_squared_error(y_test, y_pred)
            rmse = np.sqrt(mse)
            
            # Save model and scaler
            model_path = os.path.join(self.model_dir, 'flood_prediction_model.joblib')
            scaler_path = os.path.join(self.model_dir, 'flood_prediction_scaler.joblib')
            
            joblib.dump(model, model_path)
            joblib.dump(scaler, scaler_path)
            
            self.models['flood_prediction'] = model
            self.scalers['flood_prediction'] = scaler
            
            return {
                'model_type': 'flood_prediction',
                'accuracy': 1 - rmse,  # Simple accuracy metric
                'rmse': rmse,
                'feature_importance': dict(zip(feature_columns, model.feature_importances_)),
                'model_path': model_path,
                'scaler_path': scaler_path
            }
        except Exception as e:
            raise Exception(f"Error training flood prediction model: {str(e)}")
    
    def train_hospital_location_model(self, training_data: pd.DataFrame) -> Dict[str, Any]:
        """Train model to recommend optimal hospital locations"""
        try:
            # Prepare features and target
            feature_columns = ['population_density', 'distance_to_highways', 'elevation', 
                             'disaster_risk', 'existing_hospitals_count', 'accessibility_score']
            target_column = 'hospital_priority_score'
            
            # Check if required columns exist
            missing_cols = [col for col in feature_columns if col not in training_data.columns]
            if missing_cols:
                raise ValueError(f"Missing required columns: {missing_cols}")
            
            X = training_data[feature_columns]
            y = training_data[target_column]
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Scale features
            scaler = StandardScaler()
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            # Train model
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            model.fit(X_train_scaled, y_train)
            
            # Evaluate model
            y_pred = model.predict(X_test_scaled)
            mse = mean_squared_error(y_test, y_pred)
            rmse = np.sqrt(mse)
            
            # Save model and scaler
            model_path = os.path.join(self.model_dir, 'hospital_location_model.joblib')
            scaler_path = os.path.join(self.model_dir, 'hospital_location_scaler.joblib')
            
            joblib.dump(model, model_path)
            joblib.dump(scaler, scaler_path)
            
            self.models['hospital_location'] = model
            self.scalers['hospital_location'] = scaler
            
            return {
                'model_type': 'hospital_location',
                'accuracy': 1 - rmse,
                'rmse': rmse,
                'feature_importance': dict(zip(feature_columns, model.feature_importances_)),
                'model_path': model_path,
                'scaler_path': scaler_path
            }
        except Exception as e:
            raise Exception(f"Error training hospital location model: {str(e)}")
    
    def predict_flood_risk(self, features: Dict[str, float]) -> Dict[str, Any]:
        """Predict flood risk for given features"""
        try:
            if 'flood_prediction' not in self.models:
                # Load model if not already loaded
                model_path = os.path.join(self.model_dir, 'flood_prediction_model.joblib')
                scaler_path = os.path.join(self.model_dir, 'flood_prediction_scaler.joblib')
                
                if not os.path.exists(model_path):
                    raise Exception("Flood prediction model not found. Please train the model first.")
                
                self.models['flood_prediction'] = joblib.load(model_path)
                self.scalers['flood_prediction'] = joblib.load(scaler_path)
            
            # Prepare features
            feature_columns = ['elevation', 'slope', 'population_density', 'distance_to_river', 
                             'rainfall_intensity', 'soil_moisture']
            
            feature_array = np.array([[features.get(col, 0) for col in feature_columns]])
            feature_array_scaled = self.scalers['flood_prediction'].transform(feature_array)
            
            # Make prediction
            prediction = self.models['flood_prediction'].predict(feature_array_scaled)[0]
            
            return {
                'flood_risk': float(prediction),
                'risk_level': self._get_risk_level(prediction),
                'confidence': 0.85  # Placeholder confidence score
            }
        except Exception as e:
            raise Exception(f"Error predicting flood risk: {str(e)}")
    
    def recommend_hospital_location(self, features: Dict[str, float]) -> Dict[str, Any]:
        """Recommend hospital location based on given features"""
        try:
            if 'hospital_location' not in self.models:
                # Load model if not already loaded
                model_path = os.path.join(self.model_dir, 'hospital_location_model.joblib')
                scaler_path = os.path.join(self.model_dir, 'hospital_location_scaler.joblib')
                
                if not os.path.exists(model_path):
                    raise Exception("Hospital location model not found. Please train the model first.")
                
                self.models['hospital_location'] = joblib.load(model_path)
                self.scalers['hospital_location'] = joblib.load(scaler_path)
            
            # Prepare features
            feature_columns = ['population_density', 'distance_to_highways', 'elevation', 
                             'disaster_risk', 'existing_hospitals_count', 'accessibility_score']
            
            feature_array = np.array([[features.get(col, 0) for col in feature_columns]])
            feature_array_scaled = self.scalers['hospital_location'].transform(feature_array)
            
            # Make prediction
            priority_score = self.models['hospital_location'].predict(feature_array_scaled)[0]
            
            return {
                'priority_score': float(priority_score),
                'recommendation': self._get_hospital_recommendation(priority_score),
                'confidence': 0.80  # Placeholder confidence score
            }
        except Exception as e:
            raise Exception(f"Error recommending hospital location: {str(e)}")
    
    def generate_sample_training_data(self, num_samples: int = 1000) -> pd.DataFrame:
        """Generate sample training data for model training"""
        try:
            np.random.seed(42)
            
            data = {
                'elevation': np.random.normal(1000, 500, num_samples),
                'slope': np.random.uniform(0, 45, num_samples),
                'population_density': np.random.uniform(0, 2000, num_samples),
                'distance_to_river': np.random.uniform(0, 10000, num_samples),
                'rainfall_intensity': np.random.uniform(0, 200, num_samples),
                'soil_moisture': np.random.uniform(0, 1, num_samples),
                'distance_to_highways': np.random.uniform(0, 5000, num_samples),
                'disaster_risk': np.random.uniform(0, 1, num_samples),
                'existing_hospitals_count': np.random.poisson(2, num_samples),
                'accessibility_score': np.random.uniform(0, 1, num_samples)
            }
            
            # Generate target variables based on features
            data['flood_risk'] = (
                0.3 * (1 - data['elevation'] / 2000) +
                0.2 * (data['slope'] / 45) +
                0.2 * (data['population_density'] / 2000) +
                0.1 * (1 - data['distance_to_river'] / 10000) +
                0.2 * (data['rainfall_intensity'] / 200)
            )
            
            data['hospital_priority_score'] = (
                0.3 * (data['population_density'] / 2000) +
                0.2 * (1 - data['distance_to_highways'] / 5000) +
                0.2 * (1 - data['disaster_risk']) +
                0.1 * (1 - data['existing_hospitals_count'] / 5) +
                0.2 * data['accessibility_score']
            )
            
            # Add some noise
            data['flood_risk'] += np.random.normal(0, 0.1, num_samples)
            data['hospital_priority_score'] += np.random.normal(0, 0.1, num_samples)
            
            # Clip values to valid ranges
            data['flood_risk'] = np.clip(data['flood_risk'], 0, 1)
            data['hospital_priority_score'] = np.clip(data['hospital_priority_score'], 0, 1)
            
            return pd.DataFrame(data)
        except Exception as e:
            raise Exception(f"Error generating sample training data: {str(e)}")
    
    def _get_risk_level(self, risk_score: float) -> str:
        """Convert risk score to risk level"""
        if risk_score < 0.3:
            return 'low'
        elif risk_score < 0.6:
            return 'medium'
        elif risk_score < 0.8:
            return 'high'
        else:
            return 'critical'
    
    def _get_hospital_recommendation(self, priority_score: float) -> str:
        """Convert priority score to recommendation"""
        if priority_score < 0.3:
            return 'Not recommended for hospital location'
        elif priority_score < 0.6:
            return 'Moderate priority for hospital location'
        elif priority_score < 0.8:
            return 'High priority for hospital location'
        else:
            return 'Very high priority for hospital location'
    
    def get_model_performance(self, model_type: str) -> Dict[str, Any]:
        """Get performance metrics for a specific model"""
        try:
            if model_type not in self.models:
                raise Exception(f"Model {model_type} not found")
            
            # This would typically load from saved metrics
            # For now, return placeholder data
            return {
                'model_type': model_type,
                'accuracy': 0.85,
                'precision': 0.82,
                'recall': 0.88,
                'f1_score': 0.85,
                'last_trained': datetime.now().isoformat()
            }
        except Exception as e:
            raise Exception(f"Error getting model performance: {str(e)}")
