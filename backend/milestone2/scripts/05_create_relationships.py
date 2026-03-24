"""
Step 8: Create Relationships between nodes in Neo4j (WORKING VERSION)
"""

import pandas as pd
import sys
import os
from neo4j import GraphDatabase
from dotenv import load_dotenv
import time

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
            print(f"📡 Connecting with URI: {self.uri}")
            
            self.driver = GraphDatabase.driver(
                self.uri,  # Use the original URI, don't modify it!
                auth=(self.username, self.password),
                connection_timeout=30,
                max_connection_lifetime=1800,
                max_transaction_retry_time=30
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

def create_relationships_small_batches(tx, df):
    """Create relationships in smaller, more stable batches"""
    
    total_belongs = 0
    total_located = 0
    
    # Process in smaller batches of 200 companies
    batch_size = 200
    total_companies = len(df)
    
    print(f"\n📊 Processing {total_companies} companies in batches of {batch_size}")
    
    for start_idx in range(0, total_companies, batch_size):
        end_idx = min(start_idx + batch_size, total_companies)
        batch_df = df.iloc[start_idx:end_idx]
        
        print(f"\n🔄 Processing batch {start_idx//batch_size + 1}/{(total_companies-1)//batch_size + 1} "
              f"(companies {start_idx+1}-{end_idx})")
        
        # Prepare company-industry relationships
        industry_batch = []
        for _, row in batch_df.iterrows():
            company_name = str(row['name'])
            industries = []
            if pd.notna(row['category_list']):
                industries = [ind.strip() for ind in str(row['category_list']).split('|') if ind.strip()]
            
            if industries:
                industry_batch.append({
                    'company': company_name[:100],
                    'industries': industries
                })
        
        # Prepare company-country relationships
        country_batch = []
        for _, row in batch_df.iterrows():
            country_code = str(row['country_code']) if pd.notna(row['country_code']) else None
            if country_code and country_code != '-':
                country_batch.append({
                    'company': str(row['name'])[:100],
                    'country': country_code[:10]
                })
        
        # Execute industry relationships
        if industry_batch:
            try:
                result = tx.run("""
                    UNWIND $batch AS item
                    MATCH (c:Company {name: item.company})
                    WITH c, item
                    UNWIND item.industries AS industry_name
                    MATCH (i:Industry {name: industry_name})
                    MERGE (c)-[:BELONGS_TO]->(i)
                    RETURN count(*) as created
                """, batch=industry_batch)
                created = result.single()[0]
                total_belongs += created
                print(f"  ✓ Created {created} BELONGS_TO relationships (Total: {total_belongs})")
            except Exception as e:
                print(f"  ⚠️ Error in industry batch: {e}")
        
        # Execute country relationships
        if country_batch:
            try:
                result = tx.run("""
                    UNWIND $batch AS item
                    MATCH (c:Company {name: item.company})
                    MATCH (co:Country {code: item.country})
                    MERGE (c)-[:LOCATED_IN]->(co)
                    RETURN count(*) as created
                """, batch=country_batch)
                created = result.single()[0]
                total_located += created
                print(f"  ✓ Created {created} LOCATED_IN relationships (Total: {total_located})")
            except Exception as e:
                print(f"  ⚠️ Error in country batch: {e}")
        
        # Small pause between batches
        time.sleep(2)
    
    return total_belongs, total_located

def create_country_region_relationships(tx, df):
    """Create country-region relationships"""
    # Get unique country-region pairs
    pairs = []
    unique_pairs = set()
    
    for _, row in df.iterrows():
        country_code = str(row['country_code']) if pd.notna(row['country_code']) else None
        region_name = str(row['region']) if pd.notna(row['region']) else None
        
        if (country_code and country_code != '-' and 
            region_name and region_name != '-'):
            pair = (country_code, region_name)
            if pair not in unique_pairs:
                unique_pairs.add(pair)
                pairs.append({
                    'country': country_code[:10],
                    'region': region_name[:100]
                })
    
    print(f"\n🏷️ Creating {len(pairs)} unique country-region relationships...")
    
    if pairs:
        # Create in batches of 25
        batch_size = 25
        total_created = 0
        
        for i in range(0, len(pairs), batch_size):
            batch = pairs[i:i+batch_size]
            try:
                result = tx.run("""
                    UNWIND $pairs AS pair
                    MATCH (co:Country {code: pair.country})
                    MATCH (r:Region {name: pair.region})
                    MERGE (co)-[:HAS_REGION]->(r)
                    RETURN count(*) as created
                """, pairs=batch)
                created = result.single()[0]
                total_created += created
                print(f"  ✓ Created batch {i//batch_size + 1}: {created} relationships")
                time.sleep(1)
            except Exception as e:
                print(f"  ⚠️ Error in region batch: {e}")
        
        return total_created
    return 0

def main():
    print("\n" + "="*70)
    print("🚀 STEP 8: CREATE RELATIONSHIPS (WORKING VERSION)")
    print("="*70)
    
    # Load data
    data_dir = os.path.join(os.path.dirname(__file__), '../../../data')
    file_path = os.path.join(data_dir, 'investments_VC.csv')
    
    print(f"\n📂 Loading original data from: {file_path}")
    df = pd.read_csv(file_path, encoding='latin1')
    df.columns = df.columns.str.strip().str.lower()
    print(f"✅ Loaded {len(df)} companies")
    
    # Connect to Neo4j
    print("\n🔌 Connecting to Neo4j...")
    conn = Neo4jConnection()
    if not conn.connect():
        return
    
    print("\n" + "="*50)
    print("🔗 CREATING RELATIONSHIPS")
    print("="*50)
    
    with conn.driver.session() as session:
        # Create company-industry and company-country relationships
        belongs_count, located_count = session.execute_write(
            create_relationships_small_batches, df
        )
        
        # Create country-region relationships
        region_count = session.execute_write(
            create_country_region_relationships, df
        )
        
        # Final counts
        print("\n✅ Verifying final counts...")
        try:
            belongs_total = session.run(
                "MATCH ()-[r:BELONGS_TO]->() RETURN count(r) as count"
            ).single()['count']
            
            located_total = session.run(
                "MATCH ()-[r:LOCATED_IN]->() RETURN count(r) as count"
            ).single()['count']
            
            region_total = session.run(
                "MATCH ()-[r:HAS_REGION]->() RETURN count(r) as count"
            ).single()['count']
        except Exception as e:
            print(f"⚠️ Could not verify counts: {e}")
            belongs_total, located_total, region_total = "?", "?", "?"
    
    print("\n" + "="*70)
    print("📊 RELATIONSHIP CREATION SUMMARY")
    print("="*70)
    print(f"  • BELONGS_TO relationships: {belongs_total}")
    print(f"  • LOCATED_IN relationships: {located_total}")
    print(f"  • HAS_REGION relationships: {region_total}")
    print("\n✅ STEP 8 COMPLETE!")
    
    conn.close()

if __name__ == "__main__":
    main()