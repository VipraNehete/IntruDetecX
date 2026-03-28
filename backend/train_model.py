import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
from imblearn.over_sampling import RandomOverSampler
import joblib

# ---------------------- CONFIG ----------------------
DATA_PATH = 'data/processed/merged_7class_ids.csv'
MODEL_PATH = 'data/models/threat_model.pkl'
SCALER_PATH = 'data/models/scaler.pkl'

# Mapping for 7-class IDS
label_map = {
    0: 'Normal',
    1: 'DDoS',
    2: 'Port Scan',
    3: 'Brute Force',
    4: 'SQL Injection',
    5: 'Malware',
    6: 'DNS Tunneling'
}

print("==== IntrudeTex 7-Class IDS Training Started ====")

# ---------------------- LOAD DATA ----------------------
if not os.path.exists(DATA_PATH):
    raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

df = pd.read_csv(DATA_PATH)
print(f"✅ Dataset loaded. Shape: {df.shape}")
print("Label distribution:\n", df['target'].value_counts())

X = df.drop('target', axis=1)
y = df['target']

# ---------------------- TRAIN-TEST SPLIT ----------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"✅ Train-test split done. Train: {X_train.shape}, Test: {X_test.shape}")

# ---------------------- FEATURE SCALING ----------------------
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
print("✅ Features scaled")

# ---------------------- BALANCE CLASSES ----------------------
ros = RandomOverSampler(random_state=42)
X_train_bal, y_train_bal = ros.fit_resample(X_train_scaled, y_train)
print("✅ Oversampled minority classes for balanced training")
print("Class distribution after oversampling:\n", pd.Series(y_train_bal).value_counts())

# ---------------------- TRAIN MODEL ----------------------
clf = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
print("Training RandomForestClassifier ...")
clf.fit(X_train_bal, y_train_bal)
print("✅ Model trained")

# ---------------------- SAVE MODEL & SCALER ----------------------
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
joblib.dump(clf, MODEL_PATH)
joblib.dump(scaler, SCALER_PATH)
print(f"✅ Model saved to: {MODEL_PATH}")
print(f"✅ Scaler saved to: {SCALER_PATH}")

# ---------------------- EVALUATE MODEL ----------------------
y_pred = clf.predict(X_test_scaled)

print("\nClassification Report:\n")
print(classification_report(y_test, y_pred, labels=list(label_map.keys()),
                            target_names=[label_map[i] for i in sorted(label_map.keys())]))

print("Confusion Matrix:\n")
print(confusion_matrix(y_test, y_pred))

print("\n🎯 Training and evaluation completed successfully!")