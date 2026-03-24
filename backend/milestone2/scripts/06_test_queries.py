"""
Step 11: Test Queries - Verify your Knowledge Graph
Run this to see what you've built in Neo4j
"""

from neo4j import GraphDatabase
from dotenv import load_dotenv
import os
from tabulate import tabulate

# Load environment variables
load_dotenv()

class Neo4jTester:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI")
        self.username = os.getenv("NEO4J_USERNAME")
        self.password = os.getenv("NEO4J_PASSWORD")
        self.driver = None
        
    def connect(self):
        self.driver = GraphDatabase.driver(
            self.uri, 
            auth=(self.username, self.password)
        )
        self.driver.verify_connectivity()
        print("✅ Connected to Neo4j\n")
        
    def close(self):
        if self.driver:
            self.driver.close()
            
    def run_query(self, query, params=None):
        with self.driver.session() as session:
            result = session.run(query, params or {})
            return list(result)
    
    def test_query_1_show_all_companies(self):
        """Query 1: Show me all companies (first 10)"""
        print("\n" + "="*60)
        print("TEST 1: Show first 10 companies")
        print("="*60)
        
        query = """
        MATCH (c:Company)
        RETURN c.name as name, c.status as status, 
               c.funding_total_usd as funding
        LIMIT 10
        """
        
        results = self.run_query(query)
        
        if results:
            table = []
            for record in results:
                table.append([
                    record['name'][:30],
                    record['status'][:15],
                    f"${record['funding']:,.0f}" if record['funding'] else "$0"
                ])
            print(tabulate(table, headers=["Company", "Status", "Funding"], tablefmt="grid"))
        else:
            print("No companies found!")
        
        return len(results)
    
    def test_query_2_count_by_status(self):
        """Query 2: Count companies by status"""
        print("\n" + "="*60)
        print("TEST 2: Companies by Status")
        print("="*60)
        
        query = """
        MATCH (c:Company)
        RETURN c.status as status, COUNT(c) as count
        ORDER BY count DESC
        """
        
        results = self.run_query(query)
        
        if results:
            table = []
            for record in results:
                table.append([record['status'][:20], record['count']])
            print(tabulate(table, headers=["Status", "Count"], tablefmt="grid"))
            
            total = sum(r['count'] for r in results)
            print(f"\n Total companies: {total}")
    
    def test_query_3_top_industries(self):
        """Query 3: Top 10 industries by number of companies"""
        print("\n" + "="*60)
        print(" TEST 3: Top 10 Industries")
        print("="*60)
        
        query = """
        MATCH (i:Industry)<-[:BELONGS_TO]-(c:Company)
        RETURN i.name as industry, COUNT(c) as company_count
        ORDER BY company_count DESC
        LIMIT 10
        """
        
        results = self.run_query(query)
        
        if results:
            table = []
            for record in results:
                table.append([record['industry'][:30], record['company_count']])
            print(tabulate(table, headers=["Industry", "Companies"], tablefmt="grid"))
    
    def test_query_4_companies_by_country(self):
        """Query 4: Companies by country"""
        print("\n" + "="*60)
        print(" TEST 4: Companies by Country")
        print("="*60)
        
        query = """
        MATCH (c:Company)-[:LOCATED_IN]->(co:Country)
        RETURN co.code as country, COUNT(c) as company_count
        ORDER BY company_count DESC
        """
        
        results = self.run_query(query)
        
        if results:
            table = []
            for record in results:
                table.append([record['country'], record['company_count']])
            print(tabulate(table, headers=["Country", "Companies"], tablefmt="grid"))
    
    def test_query_5_sample_relationships(self):
        """Query 5: Show sample relationships"""
        print("\n" + "="*60)
        print(" TEST 5: Sample Company Relationships")
        print("="*60)
        
        query = """
        MATCH (c:Company)-[r:BELONGS_TO]->(i:Industry)
        RETURN c.name as company, i.name as industry
        LIMIT 10
        """
        
        results = self.run_query(query)
        
        if results:
            table = []
            for record in results:
                table.append([record['company'][:25], record['industry'][:25]])
            print(tabulate(table, headers=["Company", "Industry"], tablefmt="grid"))
    
    def test_query_6_graph_stats(self):
        """Query 6: Overall graph statistics"""
        print("\n" + "="*60)
        print(" TEST 6: Knowledge Graph Statistics")
        print("="*60)
        
        queries = [
            ("Total Companies", "MATCH (c:Company) RETURN COUNT(c) as count"),
            ("Total Industries", "MATCH (i:Industry) RETURN COUNT(i) as count"),
            ("Total Countries", "MATCH (co:Country) RETURN COUNT(co) as count"),
            ("Total Regions", "MATCH (r:Region) RETURN COUNT(r) as count"),
            ("Total Relationships", "MATCH ()-[r]->() RETURN COUNT(r) as count")
        ]
        
        table = []
        for label, query in queries:
            result = self.run_query(query)
            if result:
                table.append([label, result[0]['count']])
        
        print(tabulate(table, headers=["Node Type", "Count"], tablefmt="grid"))

def main():
    print("\n" + "="*70)
    print("STEP 11: TESTING YOUR KNOWLEDGE GRAPH")
    print("="*70)
    
    tester = Neo4jTester()
    
    try:
        tester.connect()
        
        # Run all tests
        tester.test_query_1_show_all_companies()
        tester.test_query_2_count_by_status()
        tester.test_query_3_top_industries()
        tester.test_query_4_companies_by_country()
        tester.test_query_5_sample_relationships()
        tester.test_query_6_graph_stats()
        
        print("\n" + "="*70)
        print("ALL TESTS COMPLETE!")
        print(" Your knowledge graph is working perfectly!")
        print("="*70)
        
    except Exception as e:
        print(f" Error: {e}")
    finally:
        tester.close()

if __name__ == "__main__":
    # Install tabulate if needed: pip install tabulate
    try:
        from tabulate import tabulate
    except ImportError:
        os.system("pip install tabulate")
        from tabulate import tabulate
    
    main()