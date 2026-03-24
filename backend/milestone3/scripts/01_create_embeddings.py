"""
Milestone 3 - Step 1: Create embeddings from company data
"""

import pandas as pd
import numpy as np
import sys
import os
import pickle
from sentence_transformers import SentenceTransformer
import faiss
from tqdm import tqdm
import time

# Add path to import from milestone1 if needed
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

class EmbeddingGenerator:
    def __init__(self):
        print("\n📦 Loading embedding model...")
        # Using a lightweight model (free, runs locally)
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        print("✅ Model loaded successfully!")
        
        self.embeddings = []
        self.texts = []
        self.metadata = []
        
    def load_company_data(self):
        """Load the investment data"""
        # Path to your CSV (from project root)
        csv_path = os.path.abspath(os.path.join(
            os.path.dirname(__file__), '../../../data/investments_VC.csv'
        ))
        
        print(f"\n📂 Loading data from: {csv_path}")
        df = pd.read_csv(csv_path, encoding='latin1')
        df.columns = df.columns.str.strip().str.lower()
        print(f"✅ Loaded {len(df)} companies")
        return df
    
    def create_company_text(self, row):
        """Create a text description for each company"""
        name = str(row['name']) if pd.notna(row['name']) else ''
        
        # Handle category_list (pipe-separated industries)
        industries = str(row['category_list']) if pd.notna(row['category_list']) else ''
        industries = industries.replace('|', ', ')  # Replace | with commas
        
        status = str(row['status']) if pd.notna(row['status']) else ''
        country = str(row['country_code']) if pd.notna(row['country_code']) else ''
        region = str(row['region']) if pd.notna(row['region']) else ''
        funding = str(row['funding_total_usd']) if pd.notna(row['funding_total_usd']) else '0'
        
        # Create a rich text description
        text = f"""
Company: {name}
Industries: {industries}
Status: {status}
Location: {country}, {region}
Total Funding: ${funding}
        """.strip()
        
        return text
    
    def generate_embeddings(self, df, batch_size=32):
        """Generate embeddings for all companies"""
        print("\n" + "="*60)
        print("🔄 GENERATING EMBEDDINGS")
        print("="*60)
        
        total_companies = len(df)
        print(f"📊 Processing {total_companies} companies...")
        
        # Prepare texts and metadata
        print("\n📝 Creating text descriptions...")
        for _, row in tqdm(df.iterrows(), total=total_companies, desc="Companies"):
            text = self.create_company_text(row)
            self.texts.append(text)
            
            # Store metadata
            self.metadata.append({
                'name': str(row['name']) if pd.notna(row['name']) else 'Unknown',
                'status': str(row['status']) if pd.notna(row['status']) else 'Unknown',
                'country': str(row['country_code']) if pd.notna(row['country_code']) else 'Unknown',
                'region': str(row['region']) if pd.notna(row['region']) else 'Unknown',
                'funding': str(row['funding_total_usd']) if pd.notna(row['funding_total_usd']) else '0',
                'index': len(self.metadata)
            })
        
        # Generate embeddings in batches
        print("\n🎯 Generating embeddings (this may take 5-10 minutes)...")
        self.embeddings = []
        
        for i in tqdm(range(0, total_companies, batch_size), desc="Batches"):
            batch_texts = self.texts[i:i+batch_size]
            batch_embeddings = self.model.encode(batch_texts, show_progress_bar=False)
            self.embeddings.extend(batch_embeddings)
            
            # Small pause to avoid memory issues
            if i % (batch_size * 10) == 0 and i > 0:
                time.sleep(1)
                print(f"  ✅ Processed {i}/{total_companies} companies...")
        
        self.embeddings = np.array(self.embeddings).astype('float32')
        print(f"\n✅ Generated {len(self.embeddings)} embeddings")
        print(f"📏 Embedding dimension: {self.embeddings.shape[1]}")
        
        return self.embeddings
    
    def create_faiss_index(self):
        """Create FAISS index for similarity search"""
        print("\n" + "="*60)
        print("🗃️ CREATING FAISS INDEX")
        print("="*60)
        
        dimension = self.embeddings.shape[1]
        
        # Create L2 index (euclidean distance)
        print(f"📏 Creating index with dimension {dimension}...")
        index = faiss.IndexFlatL2(dimension)
        
        # Add vectors to index
        print("📊 Adding embeddings to index...")
        index.add(self.embeddings)
        
        print(f"✅ FAISS index created with {index.ntotal} vectors")
        return index
    
    def save_everything(self, output_dir='data/embeddings'):
        """Save all files"""
        print("\n" + "="*60)
        print("💾 SAVING FILES")
        print("="*60)
        
        # Create output directory
        os.makedirs(output_dir, exist_ok=True)
        
        # Save embeddings
        embeddings_path = os.path.join(output_dir, 'embeddings.npy')
        np.save(embeddings_path, self.embeddings)
        print(f"✅ Embeddings saved to: {embeddings_path}")
        
        # Save texts
        texts_path = os.path.join(output_dir, 'texts.pkl')
        with open(texts_path, 'wb') as f:
            pickle.dump(self.texts, f)
        print(f"✅ Texts saved to: {texts_path}")
        
        # Save metadata
        metadata_path = os.path.join(output_dir, 'metadata.pkl')
        with open(metadata_path, 'wb') as f:
            pickle.dump(self.metadata, f)
        print(f"✅ Metadata saved to: {metadata_path}")
        
        # Save FAISS index
        index = self.create_faiss_index()
        index_path = os.path.join(output_dir, 'faiss.index')
        faiss.write_index(index, index_path)
        print(f"✅ FAISS index saved to: {index_path}")
        
        # Save sample for testing
        sample_size = min(5, len(self.embeddings))
        print(f"\n📝 Sample companies:")
        for i in range(sample_size):
            print(f"  {i+1}. {self.metadata[i]['name']}")
        
        return index
    
    def test_simple_search(self, index, query, k=5):
        """Test the FAISS index with a sample query"""
        print("\n" + "="*60)
        print(f"🔍 TESTING SEARCH: '{query}'")
        print("="*60)
        
        # Encode query
        query_embedding = self.model.encode([query]).astype('float32')
        
        # Search
        distances, indices = index.search(query_embedding, k)
        
        print(f"\nTop {k} results:")
        for i, (idx, distance) in enumerate(zip(indices[0], distances[0])):
            if idx < len(self.metadata):
                company = self.metadata[idx]
                similarity = 1 / (1 + distance)  # Convert to similarity score
                print(f"\n{i+1}. {company['name']} (Score: {similarity:.3f})")
                print(f"   Location: {company['country']}, {company['region']}")
                print(f"   Status: {company['status']}")

def main():
    print("\n" + "="*70)
    print("🚀 MILESTONE 3 - STEP 1: CREATE EMBEDDINGS")
    print("="*70)
    
    # Initialize generator
    generator = EmbeddingGenerator()
    
    # Load data
    df = generator.load_company_data()
    
    # Generate embeddings
    generator.generate_embeddings(df)
    
    # Save everything
    index = generator.save_everything()
    
    # Test with sample queries
    test_queries = [
        "technology companies in California",
        "e-commerce startups",
        "biotech companies",
        "acquired companies",
        "artificial intelligence"
    ]
    
    for query in test_queries:
        generator.test_simple_search(index, query)
        print("\n" + "-"*50)
    
    print("\n" + "="*70)
    print("✅ STEP 1 COMPLETE!")
    print("📁 Embeddings saved in: backend/milestone3/data/embeddings/")
    print("="*70)

if __name__ == "__main__":
    main()