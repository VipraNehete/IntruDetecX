import os
import pandas as pd

# Paths to your datasets
datasets = {
    "CICIDS2017": "data/models/cicids2017_processed.csv",
    "DNS Tunneling": "data/models/dns_tunneling_processed.csv"
}

# Map numeric labels to readable names
label_map = {
    0: "Normal",
    1: "DDoS",
    2: "Port Scan",
    3: "Brute Force",
    4: "SQL Injection",
    5: "Malware",
    6: "Reconnaissance",
    7: "DNS-Tunneling"
}

for name, path in datasets.items():
    print(f"\n=== {name} Dataset ===")
    
    # Check if file exists
    if not os.path.exists(path):
        print(f"File not found: {path}")
        continue

    # Load dataset
    df = pd.read_csv(path)
    print("Shape:", df.shape)
    print("Columns:", df.columns.tolist())

    # Decide which column to use
    if "label" in df.columns:
        label_col = "label"
    elif "unified_label" in df.columns:
        label_col = "unified_label"
    else:
        print("No label column found!")
        continue

    # Check if mapping is needed
    if df[label_col].dtype in [int, float]:
        labels = df[label_col].map(label_map)
    else:
        labels = df[label_col]

    print("\nLabel Distribution:")
    print(labels.value_counts())