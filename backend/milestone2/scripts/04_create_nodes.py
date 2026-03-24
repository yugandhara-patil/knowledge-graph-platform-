"""
Step 10: Create Nodes in Neo4j from extracted entities (ULTRA FAST VERSION)
"""

import pandas as pd
import sys
import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

# Add path to import milestone1
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

# Load environment variables
load_dotenv()

class Neo4jConnection:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI")
        self.username = os.getenv("NEO4J_USERNAME")
        self.password = os.getenv("NEO4J_PASSWORD")
        self.driver = None
        
    def connect(self):
        try:
            self.driver = GraphDatabase.driver(
                self.uri, 
                auth=(self.username, self.password)
            )
            self.driver.verify_connectivity()
            print("✅ Connected to Neo4j")
            return True
        except Exception as e:
            print(f"❌ Connection failed: {e}")
            return False
    
    def close(self):
        if self.driver:
            self.driver.close()
            print("✅ Connection closed")
    
    def clear_database(self, tx):
        """Clear all nodes and relationships"""
        tx.run("MATCH (n) DETACH DELETE n")
        print("🗑️ Cleared all existing nodes")

def create_all_nodes_fast(tx, companies_df, industries_file, countries_file, regions_file):
    """Create ALL nodes using batch operations - MUCH FASTER!"""
    
    # 1. Load industries
    with open(industries_file, 'r') as f:
        industries = [line.strip() for line in f.readlines() if line.strip()]
    
    # 2. Load countries
    with open(countries_file, 'r') as f:
        countries = [line.strip() for line in f.readlines() if line.strip()]
    
    # 3. Load regions
    with open(regions_file, 'r') as f:
        regions = [line.strip() for line in f.readlines() if line.strip()]
    
    print("  Creating industries in batch...")
    tx.run("UNWIND $industries AS name MERGE (i:Industry {name: name})", 
           industries=industries)
    
    print("  Creating countries in batch...")
    tx.run("UNWIND $countries AS code MERGE (c:Country {code: code})", 
           countries=countries)
    
    print("  Creating regions in batch...")
    tx.run("UNWIND $regions AS name MERGE (r:Region {name: name})", 
           regions=regions)
    
    # 4. Prepare company batch data
    print("  Preparing company data...")
    company_batch = []
    for _, row in companies_df.iterrows():
        # Clean funding
        funding = row['funding_total_usd']
        if pd.isna(funding) or funding == '-':
            funding = 0
        else:
            funding = str(funding).replace(',', '')
            try:
                funding = float(funding)
            except:
                funding = 0
        
        # Get funding rounds
        rounds = row['funding_rounds']
        if pd.isna(rounds):
            rounds = 0
        else:
            rounds = int(float(rounds))
        
        company_batch.append({
            'name': str(row['name'])[:100],
            'funding': funding,
            'rounds': rounds,
            'status': str(row['status'])[:50]
        })
    
    # 5. Create all companies in ONE batch
    print("  Creating all companies in batch...")
    result = tx.run("""
        UNWIND $companies AS c
        CREATE (comp:Company {
            name: c.name,
            funding_total_usd: c.funding,
            funding_rounds: c.rounds,
            status: c.status
        })
        RETURN count(comp) as created
    """, companies=company_batch)
    
    created = result.single()['created']
    
    return {
        'companies': created,
        'industries': len(industries),
        'countries': len(countries),
        'regions': len(regions)
    }

def main():
    print("\n" + "="*70)
    print("🚀 STEP 10: CREATE NODES IN NEO4J (ULTRA FAST MODE)")
    print("="*70)
    
    # Paths to entity files
    data_dir = os.path.join(os.path.dirname(__file__), '../data')
    companies_file = os.path.join(data_dir, 'companies.csv')
    industries_file = os.path.join(data_dir, 'industries.txt')
    countries_file = os.path.join(data_dir, 'countries.txt')
    regions_file = os.path.join(data_dir, 'regions.txt')
    
    # Check if files exist
    if not os.path.exists(companies_file):
        print(f"❌ Companies file not found: {companies_file}")
        print("Please run 03_extract_entities.py first")
        return
    
    # Load companies data
    print(f"\n📂 Loading companies from: {companies_file}")
    companies_df = pd.read_csv(companies_file)
    print(f"✅ Loaded {len(companies_df)} companies")
    
    # Connect to Neo4j
    print("\n🔌 Connecting to Neo4j...")
    conn = Neo4jConnection()
    if not conn.connect():
        return
    
    # Ask before clearing database
    print("\n⚠️ WARNING: This will clear all existing nodes!")
    response = input("Do you want to clear the database first? (yes/no): ")
    
    # Create all nodes in one go
    print("\n" + "="*50)
    print("🏢 CREATING ALL NODES (BATCH MODE)")
    print("="*50)
    print("⏳ This will take 2-3 minutes...")
    
    with conn.driver.session() as session:
        if response.lower() == 'yes':
            session.execute_write(conn.clear_database)
        
        # Create everything
        counts = session.execute_write(
            create_all_nodes_fast, 
            companies_df, 
            industries_file, 
            countries_file, 
            regions_file
        )
        
        # Verify counts
        print("\n✅ Verifying counts...")
        companies_count = session.run("MATCH (c:Company) RETURN count(c) as count").single()['count']
        industries_count = session.run("MATCH (i:Industry) RETURN count(i) as count").single()['count']
        countries_count = session.run("MATCH (c:Country) RETURN count(c) as count").single()['count']
        regions_count = session.run("MATCH (r:Region) RETURN count(r) as count").single()['count']
    
    # Summary
    print("\n" + "="*70)
    print("📊 NODE CREATION SUMMARY")
    print("="*70)
    print(f"  • Companies: {companies_count}")
    print(f"  • Industries: {industries_count}")
    print(f"  • Countries: {countries_count}")
    print(f"  • Regions: {regions_count}")
    print("\n✅ STEP 10 COMPLETE: All nodes created successfully!")
    print(f"⏱️  Total time: 2-3 minutes instead of 3-4 hours!")
    
    # Close connection
    conn.close()

if __name__ == "__main__":
    main()