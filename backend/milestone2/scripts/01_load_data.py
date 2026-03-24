
import pandas as pd
import sys
import os

# Add the backend folder to Python path so we can import milestone1
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

try:
    from milestone1.milestone1 import load_data, get_schema
    print(" Successfully imported from Milestone 1!")
except ImportError as e:
    print(f" Could not import from milestone1: {e}")
    print("Make sure milestone1.py exists in backend/milestone1/")
    sys.exit(1)

def find_csv_file():
    """
    Try multiple possible locations for the CSV file
    """
    possible_paths = [
        # Path from project root (correct one)
        os.path.abspath(os.path.join(
            os.path.dirname(__file__), '../../../data/investments_VC.csv'
        )),
        # Alternative: with different case
        os.path.abspath(os.path.join(
            os.path.dirname(__file__), '../../../data/investments_vc.csv'
        )),
        # Alternative: in current directory
        os.path.abspath(os.path.join(
            os.path.dirname(__file__), '../../data/investments_VC.csv'
        )),
        # Alternative: in backend folder
        os.path.abspath(os.path.join(
            os.path.dirname(__file__), '../../data/investments_VC.csv'
        )),
    ]
    
    for path in possible_paths:
        if os.path.exists(path):
            print(f" Found CSV at: {path}")
            return path
    
    # If not found, list what IS in the data directory
    data_dir = os.path.abspath(os.path.join(
        os.path.dirname(__file__), '../../../data'
    ))
    
    print(f"\n  CSV not found. Looking in: {data_dir}")
    
    if os.path.exists(data_dir):
        print("\nFiles in data directory:")
        for file in os.listdir(data_dir):
            print(f"  - {file}")
    else:
        print(f"\nData directory does not exist: {data_dir}")
    
    return None

def load_investment_data():
    """
    Load the investment dataset using Milestone 1 function
    """
    # Find the CSV file
    csv_path = find_csv_file()
    
    if csv_path is None:
        return None
    
    # Load data using Milestone 1 function
    df = load_data(csv_path)
    
    print(f"\n  Successfully loaded {len(df)} companies!")
    return df

def preview_data(df):
    """
    Show preview of the loaded data
    """
    print("\n" + "="*50)
    print("DATA PREVIEW")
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

def show_schema():
    """
    Display the knowledge graph schema from Milestone 1
    """
    print("\n" + "="*50)
    print("KNOWLEDGE GRAPH SCHEMA")
    print("="*50)
    
    schema = get_schema()
    
    print("\n  NODES:")
    for node in schema["nodes"]:
        print(f"  • {node['label']}")
        print(f"    Properties: {node['properties']}")
    
    print("\n RELATIONSHIPS:")
    for rel in schema["relationships"]:
        print(f"  • ({rel['from']}) -[{rel['type']}]-> ({rel['to']})")

if __name__ == "__main__":
    print("\n  MILESTONE 2 - STEP 1: Loading Milestone 1 Data\n")
    
    # Load the data
    df = load_investment_data()
    
    if df is not None:
        # Preview the data
        preview_data(df)
        
        # Show the schema
        show_schema()
        
        print("\n Data loaded successfully.")
        print("\n Next step: Set up Neo4j database")
    else:
        print("\n Failed to load data. Please check the file path.")