"""
Step 3: Hybrid Search - Combine Embeddings + Neo4j
"""

import numpy as np
import faiss
import pickle
from sentence_transformers import SentenceTransformer
from neo4j import GraphDatabase
from dotenv import load_dotenv
import os

load_dotenv()

class HybridSearch:
    def __init__(self):
        print("📦 Loading models...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load FAISS
        self.index = faiss.read_index('data/embeddings/faiss.index')
        with open('data/embeddings/metadata.pkl', 'rb') as f:
            self.metadata = pickle.load(f)
        
        # Connect to Neo4j
        self.neo4j_driver = GraphDatabase.driver(
            os.getenv("NEO4J_URI"),
            auth=(os.getenv("NEO4J_USERNAME"), os.getenv("NEO4J_PASSWORD"))
        )
        print("✅ Connected to Neo4j")
    
    def get_company_details(self, company_name):
        """Get full company details from Neo4j"""
        with self.neo4j_driver.session() as session:
            result = session.run(
                "MATCH (c:Company {name: $name}) "
                "OPTIONAL MATCH (c)-[:BELONGS_TO]->(i:Industry) "
                "OPTIONAL MATCH (c)-[:LOCATED_IN]->(co:Country) "
                "RETURN c.name as name, c.funding_total_usd as funding, "
                "c.status as status, collect(DISTINCT i.name) as industries, "
                "co.code as country",
                name=company_name
            )
            return result.single()
    
    def search(self, query, k=5):
        print(f"\n🔍 Searching: '{query}'")
        
        # FAISS search
        query_vector = self.model.encode([query]).astype('float32')
        distances, indices = self.index.search(query_vector, k)
        similarities = 1 / (1 + distances[0])
        
        print("\n📊 Enhanced Results:")
        print("-" * 80)
        
        for i, (idx, score) in enumerate(zip(indices[0], similarities)):
            company = self.metadata[idx]
            
            # Get Neo4j details
            details = self.get_company_details(company['name'])
            
            if details:
                print(f"{i+1}. {details['name']} (Score: {score:.3f})")
                print(f"   Industries: {', '.join(details['industries'][:3])}")
                print(f"   Funding: ${details['funding']}")
                print(f"   Status: {details['status']}")
                print(f"   Country: {details['country']}")
            else:
                print(f"{i+1}. {company['name']} (Score: {score:.3f})")
                print(f"   Location: {company['country']}, {company['region']}")
            
            print()
    
    def close(self):
        self.neo4j_driver.close()

def main():
    print("="*70)
    print("🚀 STEP 3: HYBRID SEARCH (FAISS + Neo4j)")
    print("="*70)
    
    searcher = HybridSearch()
    
    test_queries = [
        "AI companies with funding",
        "e-commerce startups in USA",
        "acquired gaming companies"
    ]
    
    for query in test_queries:
        searcher.search(query)
        print("-" * 80)
    
    searcher.close()
    print("\n✅ Hybrid Search is working!")

if __name__ == "__main__":
    main()