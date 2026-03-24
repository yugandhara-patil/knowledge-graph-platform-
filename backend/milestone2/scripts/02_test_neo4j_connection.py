"""
Step 2: Test Neo4j Connection
This script tests connection to your Neo4j AuraDB instance
"""

from neo4j import GraphDatabase
import os
from dotenv import load_dotenv
import sys

# Load environment variables from .env file
load_dotenv()

class Neo4jConnection:
    def __init__(self):
        # Get credentials from environment variables
        self.uri = os.getenv("NEO4J_URI")
        self.username = os.getenv("NEO4J_USERNAME")
        self.password = os.getenv("NEO4J_PASSWORD")
        self.driver = None
        
    def connect(self):
        """Establish connection to Neo4j"""
        try:
            self.driver = GraphDatabase.driver(
                self.uri, 
                auth=(self.username, self.password)
            )
            
            # Verify connection works [citation:6]
            self.driver.verify_connectivity()
            print("Successfully connected to Neo4j AuraDB!")
            return True
            
        except Exception as e:
            print(f" Connection failed: {e}")
            return False
    
    def close(self):
        """Close the connection"""
        if self.driver:
            self.driver.close()
            print(" Connection closed")
    
    def test_simple_query(self):
        """Run a simple query to test database"""
        with self.driver.session() as session:
            result = session.run("RETURN 'Hello from Neo4j!' as message")
            record = result.single()
            print(f" Query result: {record['message']}")
            return record['message']

def main():
    print("\n" + "="*50)
    print(" TESTING NEO4J DATABASE CONNECTION")
    print("="*50)
    
    # Check if credentials are set
    if not os.getenv("NEO4J_URI"):
        print(" NEO4J_URI not found in .env file")
        print("Please add your Neo4j credentials to backend/milestone2/.env")
        return
    
    print(f" Connecting to: {os.getenv('NEO4J_URI')}")
    
    # Create connection instance
    conn = Neo4jConnection()
    
    # Test connection
    if conn.connect():
        # Run a test query
        conn.test_simple_query()
        
        # Try creating a simple node [citation:1]
        with conn.driver.session() as session:
            session.run(
                "CREATE (t:Test {name: $name, created: datetime()})",
                name="Connection Test"
            )
            print(" Created test node")
            
            # Read it back
            result = session.run(
                "MATCH (t:Test) RETURN t.name as name LIMIT 1"
            )
            record = result.single()
            if record:
                print(f" Found test node: {record['name']}")
    
    # Close connection
    conn.close()
    
    print("\n" + "="*50)
    print(" STEP 2 COMPLETE: Neo4j connection test done!")
    print("="*50)

if __name__ == "__main__":
    main()