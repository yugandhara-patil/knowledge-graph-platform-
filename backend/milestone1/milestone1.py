# -*- coding: utf-8 -*-
"""
Milestone 1: Data Ingestion & Cleaning
Investment VC Dataset
"""

import pandas as pd

def load_data(path):
    """
    Load and clean the investment VC dataset
    
    Args:
        path (str): Path to the CSV file
        
    Returns:
        pandas.DataFrame: Cleaned dataframe
    """
    # Load dataset
    df = pd.read_csv(path, encoding="latin1")
    
    # Print original shape
    print(f"Original dataset shape: {df.shape}")
    
    # Clean column names
    df.columns = df.columns.str.strip().str.lower()
    
    # Store original for comparison
    original_len = len(df)
    
    # Remove missing values
    df = df.dropna()
    print(f"After removing null values: {len(df)} rows (removed {original_len - len(df)})")
    
    # Remove duplicate rows
    before_dedup = len(df)
    df = df.drop_duplicates()
    print(f"After removing duplicates: {len(df)} rows (removed {before_dedup - len(df)})")
    
    # Select relevant columns for knowledge graph
    relevant_columns = [
        'name',
        'category_list', 
        'funding_total_usd',
        'funding_rounds',
        'country_code',
        'region',
        'status'
    ]
    
    # Check which columns exist
    available_columns = [col for col in relevant_columns if col in df.columns]
    print(f"Selected columns: {available_columns}")
    
    df = df[available_columns]
    
    return df

def explore_data(df):
    """Print basic information about the dataset"""
    print("\n" + "="*50)
    print("DATASET EXPLORATION")
    print("="*50)
    
    print(f"\nShape: {df.shape}")
    print(f"\nColumns: {df.columns.tolist()}")
    
    print("\nFirst 5 rows:")
    print(df.head())
    
    print("\nLast 5 rows:")
    print(df.tail())
    
    print("\nData Types:")
    print(df.dtypes)
    
    print("\nMissing Values:")
    print(df.isnull().sum())
    
    print("\nBasic Statistics:")
    print(df.describe(include='all'))

def get_schema():
    """
    Return the knowledge graph schema
    """
    schema = {
        "nodes": [
            {
                "label": "Company",
                "properties": ["name", "status", "funding_total_usd", "funding_rounds"]
            },
            {
                "label": "Industry",
                "properties": ["category_list"]
            },
            {
                "label": "Country",
                "properties": ["country_code"]
            },
            {
                "label": "Region",
                "properties": ["region"]
            }
        ],
        "relationships": [
            {
                "type": "BELONGS_TO",
                "from": "Company",
                "to": "Industry"
            },
            {
                "type": "LOCATED_IN",
                "from": "Company",
                "to": "Country"
            },
            {
                "type": "HAS_REGION",
                "from": "Country",
                "to": "Region"
            }
        ]
    }
    return schema

if __name__ == "__main__":
    # Test the functions
    print("Testing Milestone 1 code...")
    
    # Load data (adjust path as needed)
    file_path = "../../data/investments_VC.csv"
    df = load_data(file_path)
    
    # Explore the data
    explore_data(df)
    
    # Show schema
    print("\n" + "="*50)
    print("KNOWLEDGE GRAPH SCHEMA")
    print("="*50)
    schema = get_schema()
    print("Nodes:")
    for node in schema["nodes"]:
        print(f"  - {node['label']}: {node['properties']}")
    print("\nRelationships:")
    for rel in schema["relationships"]:
        print(f"  - ({rel['from']}) -[{rel['type']}]-> ({rel['to']})")
    
    print("\n✅ Milestone 1 completed successfully!")