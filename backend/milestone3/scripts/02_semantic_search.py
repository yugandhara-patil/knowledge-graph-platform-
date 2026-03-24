"""
Step 2: Semantic Search - Find companies by meaning
"""

import numpy as np
import faiss
import pickle
import os
from sentence_transformers import SentenceTransformer

class SemanticSearch:
    def __init__(self):
        print("📦 Loading embedding model...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load embeddings and metadata
        self.load_data()
    
    def load_data(self):
        """Load FAISS index and metadata"""
        print("📂 Loading FAISS index...")
        self.index = faiss.read_index('data/embeddings/faiss.index')
        
        print("📂 Loading metadata...")
        with open('data/embeddings/metadata.pkl', 'rb') as f:
            self.metadata = pickle.load(f)
        
        print(f"✅ Loaded {len(self.metadata)} companies")
        print(f"✅ FAISS index contains {self.index.ntotal} vectors")
    
    def search(self, query, k=5):
        """Search for companies similar to query"""
        print(f"\n🔍 Searching: '{query}'")
        
        # Convert query to embedding
        query_vector = self.model.encode([query]).astype('float32')
        
        # Search in FAISS
        distances, indices = self.index.search(query_vector, k)
        
        # Convert distances to similarity scores (0-1)
        similarities = 1 / (1 + distances[0])
        
        # Display results
        print("\n📊 Top Results:")
        print("-" * 60)
        for i, (idx, score) in enumerate(zip(indices[0], similarities)):
            company = self.metadata[idx]
            print(f"{i+1}. {company['name']} (Score: {score:.3f})")
            print(f"   Location: {company['country']}, {company['region']}")
            print(f"   Status: {company['status']}")
            print()
        
        return indices[0], similarities

def main():
    print("="*70)
    print("🚀 STEP 2: SEMANTIC SEARCH")
    print("="*70)
    
    # Initialize search
    searcher = SemanticSearch()
    
    # Test with sample queries
    test_queries = [
        "artificial intelligence startups",
        "e-commerce companies in California",
        "biotech firms with funding",
        "acquired gaming companies",
        "health tech companies"
    ]
    
    for query in test_queries:
        searcher.search(query)
        print("-" * 70)
    
    print("\n✅ Semantic Search is working!")

if __name__ == "__main__":
    main()