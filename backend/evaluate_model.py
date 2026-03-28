import joblib
import pandas as pd
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, roc_auc_score

# -------------------------------
# Configuration
# -------------------------------
DATA_PATH = 'data/processed/merged_7class_ids.csv'
MODEL_PATH = 'data/models/threat_model.pkl'
SCALER_PATH = 'data/models/scaler.pkl'

# Correct mapping for your current dataset
label_map = {
    0: 'Normal',
    1: 'DDoS',
    2: 'Port Scan',
    3: 'Brute Force',
    4: 'SQL Injection',
    5: 'Malware',
    7: 'DNS Tunneling'  # Keep 7 as in dataset
}

# -------------------------------
# Load Dataset
# -------------------------------
print("==== IntrudeTex 7-Class IDS Evaluation Started ====")
df = pd.read_csv(DATA_PATH)
X = df.drop(columns=['target'])
y = df['target']

print(f"✅ Dataset loaded. Shape: {df.shape}")

# -------------------------------
# Load Model and Scaler
# -------------------------------
model = joblib.load(MODEL_PATH)
scaler = joblib.load(SCALER_PATH)
print("✅ Model and scaler loaded successfully.")

# -------------------------------
# Scale Features
# -------------------------------
X_scaled = scaler.transform(X)
print("✅ Test data scaled successfully.")

# -------------------------------
# Make Predictions
# -------------------------------
y_pred = model.predict(X_scaled)
accuracy = accuracy_score(y, y_pred)
print(f"\n🎯 Overall Test Accuracy: {accuracy * 100:.2f}%\n")

# -------------------------------
# Classification Report
# -------------------------------
labels_in_test = sorted(np.unique(y))
target_names = [label_map[i] for i in labels_in_test]

print("Classification Report:\n")
print(classification_report(y, y_pred, labels=labels_in_test, target_names=target_names, zero_division=0))

# -------------------------------
# Confusion Matrix
# -------------------------------
cm = confusion_matrix(y, y_pred, labels=labels_in_test)
print("Confusion Matrix:\n")
print(cm)

# -------------------------------
# Accuracy per Attack Type
# -------------------------------
print("\n📊 Accuracy Per Attack Type:")
for label in labels_in_test:
    idx = np.where(y == label)[0]
    correct = np.sum(y_pred[idx] == label)
    total = len(idx)
    acc = (correct / total) * 100 if total > 0 else 0
    print(f"{label_map[label]}: {acc:.2f}%")

# -------------------------------
# ROC-AUC Score (Multi-class)
# -------------------------------
try:
    if len(labels_in_test) > 1:
        from sklearn.preprocessing import label_binarize
        y_onehot = label_binarize(y, classes=labels_in_test)
        y_pred_onehot = label_binarize(y_pred, classes=labels_in_test)
        roc_auc = roc_auc_score(y_onehot, y_pred_onehot, average='macro')
        print(f"\n🔥 ROC-AUC Score: {roc_auc:.4f}")
except Exception as e:
    print(f"⚠️ ROC-AUC calculation skipped: {e}")

print("\n==== Evaluation Completed Successfully ====")