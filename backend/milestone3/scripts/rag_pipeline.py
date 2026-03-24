"""
Step 4: RAG Pipeline with Google Gemini (NEW VERSION)
"""

import numpy as np
import faiss
import pickle
import os
from sentence_transformers import SentenceTransformer
from neo4j import GraphDatabase
from dotenv import load_dotenv
from google import genai
from google.genai import types
import time

# Load environment variables
load_dotenv()

class RAGPipeline:
    def __init__(self):
        print("📦 Loading models...")
        # Load embedding model for search
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load FAISS index and metadata
        print("📂 Loading FAISS index...")
        self.index = faiss.read_index('data/embeddings/faiss.index')
        
        print("📂 Loading metadata...")
        with open('data/embeddings/metadata.pkl', 'rb') as f:
            self.metadata = pickle.load(f)
        
        print(f"✅ Loaded {len(self.metadata)} companies")
        
        # Connect to Neo4j
        self.connect_neo4j()
        
        # Initialize Gemini with NEW library
        self.setup_gemini()
    
    def connect_neo4j(self):
        """Connect to Neo4j database"""
        try:
            self.neo4j_driver = GraphDatabase.driver(
                os.getenv("NEO4J_URI"),
                auth=(os.getenv("NEO4J_USERNAME"), os.getenv("NEO4J_PASSWORD"))
            )
            self.neo4j_driver.verify_connectivity()
            print("✅ Connected to Neo4j")
        except Exception as e:
            print(f"⚠️ Neo4j connection failed: {e}")
            self.neo4j_driver = None
    
    def setup_gemini(self):
        """Setup Google Gemini with NEW library"""
        api_key = os.getenv("GEMINI_API_KEY")
        if api_key:
            self.gemini_client = genai.Client(api_key=api_key)
            print("✅ Google Gemini initialized with new library!")
            
            # Test the connection
            try:
                response = self.gemini_client.models.generate_content(
                    model="gemini-2.0-flash-exp",
                    contents="Hello"
                )
                print("✅ Gemini connection test successful!")
            except Exception as e:
                print(f"⚠️ Gemini test failed: {e}")
        else:
            print("⚠️ No Gemini API key found. Set GEMINI_API_KEY in .env")
            self.gemini_client = None
    
    def get_company_details(self, company_name):
        """Get full company details from Neo4j"""
        if not self.neo4j_driver:
            return None
        
        try:
            with self.neo4j_driver.session() as session:
                result = session.run("""
                    MATCH (c:Company {name: $name})
                    OPTIONAL MATCH (c)-[:BELONGS_TO]->(i:Industry)
                    OPTIONAL MATCH (c)-[:LOCATED_IN]->(co:Country)
                    RETURN c.name as name, 
                           c.funding_total_usd as funding,
                           c.status as status,
                           collect(DISTINCT i.name) as industries,
                           co.code as country
                """, name=company_name)
                return result.single()
        except Exception as e:
            return None
    
    def search_companies(self, query, k=10):
        """Search for relevant companies using FAISS"""
        query_vector = self.model.encode([query]).astype('float32')
        distances, indices = self.index.search(query_vector, k)
        similarities = 1 / (1 + distances[0])
        
        results = []
        for idx, score in zip(indices[0], similarities):
            company = self.metadata[idx]
            details = self.get_company_details(company['name'])
            
            if details:
                results.append({
                    'name': company['name'],
                    'score': float(score),
                    'funding': details['funding'],
                    'status': details['status'],
                    'industries': details['industries'],
                    'country': details['country']
                })
            else:
                results.append({
                    'name': company['name'],
                    'score': float(score),
                    'funding': 0,
                    'status': company['status'],
                    'industries': [],
                    'country': company['country']
                })
        
        return results
    
    def create_context(self, results):
        """Create context string from search results"""
        context = "Here are relevant companies from the database:\n\n"
        
        for i, r in enumerate(results[:5], 1):
            context += f"{i}. {r['name']}\n"
            if r['industries']:
                context += f"   Industries: {', '.join(r['industries'][:3])}\n"
            if r['funding'] and r['funding'] > 0:
                context += f"   Funding: ${r['funding']:,.0f}\n"
            context += f"   Status: {r['status']}\n"
            if r['country'] and r['country'] != 'Unknown':
                context += f"   Country: {r['country']}\n"
            context += "\n"
        
        return context
    
    def ask(self, question):
        """Ask a question and get an answer using Gemini"""
        print(f"\n❓ Question: {question}")
        print("-" * 70)
        
        # Step 1: Search for relevant companies
        print("🔍 Searching for relevant companies...")
        results = self.search_companies(question)
        
        # Step 2: Create context from results
        context = self.create_context(results)
        
        # Step 3: Show what we found
        print(f"\n📚 Found {len(results)} relevant companies")
        print(f"📊 Top matches:")
        for i, r in enumerate(results[:3]):
            print(f"   {i+1}. {r['name']} (Score: {r['score']:.3f})")
        
        # Step 4: Generate answer with Gemini
        if self.gemini_client:
            print("\n🤖 Generating answer with Google Gemini...")
            
            prompt = f"""You are a helpful assistant that answers questions about companies, investments, and startups. Use the provided context to answer accurately. If the context doesn't contain relevant information, say so.

Question: {question}

Context:
{context}

Please answer the question based on the context provided."""
            
            try:
                response = self.gemini_client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt
                )
                answer = response.text
                
                print("\n📝 Answer:")
                print("-" * 50)
                print(answer)
                print("-" * 50)
                
                return answer
            except Exception as e:
                print(f"❌ Gemini API error: {e}")
                return None
        else:
            print("\n📝 No Gemini available. Here are the raw results:")
            for i, r in enumerate(results[:5]):
                print(f"\n{i+1}. {r['name']}")
                if r['funding'] > 0:
                    print(f"   Funding: ${r['funding']:,.0f}")
                print(f"   Status: {r['status']}")
        
        return results
    
    def close(self):
        """Close connections"""
        if self.neo4j_driver:
            self.neo4j_driver.close()
            print("✅ Neo4j connection closed")

def main():
    print("\n" + "="*70)
    print("🚀 STEP 4: RAG PIPELINE with Google Gemini (NEW VERSION)")
    print("="*70)
    
    rag = RAGPipeline()
    
    # Test questions
    questions = [
        "What AI companies have the most funding?",
        "Find e-commerce startups in California",
        "Which gaming companies were acquired?",
        "Show me biotech companies in Boston",
        "What are the top funded companies in the USA?"
    ]
    
    for question in questions:
        rag.ask(question)
        print("\n" + "-"*70)
        time.sleep(2)  # Pause between questions
    
    rag.close()
    print("\n✅ RAG Pipeline is ready!")

if __name__ == "__main__":
    main()