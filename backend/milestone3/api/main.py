"""
Knowledge Graph API - Using CSV Data
"""

import os
import pandas as pd
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Import ChatBot
from chatbot import CompanyChatbot

# Create FastAPI app
app = FastAPI(title="Knowledge Graph API")

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Find the CSV file
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(os.path.dirname(os.path.dirname(current_dir)))
csv_path = os.path.join(project_root, 'data', 'investments_VC.csv')
csv_path = os.path.normpath(csv_path)

print(f"📂 Looking for CSV at: {csv_path}")
print(f"📁 File exists: {os.path.exists(csv_path)}")

# Load CSV data
df = pd.DataFrame()
encodings_to_try = ['utf-8', 'latin-1', 'iso-8859-1', 'cp1252']

for encoding in encodings_to_try:
    try:
        print(f"🔄 Trying encoding: {encoding}")
        df = pd.read_csv(csv_path, encoding=encoding)
        
        # Clean column names (remove spaces)
        df.columns = df.columns.str.strip()
        
        print(f"✅ Successfully loaded with {encoding} encoding!")
        print(f"✅ Loaded {len(df)} companies from CSV")
        print(f"📊 Columns: {list(df.columns)}")
        break
    except Exception as e:
        print(f"❌ Failed with {encoding}: {e}")
        continue

if df.empty:
    print("❌ Could not load CSV")
    # Create empty dataframe with expected columns
    df = pd.DataFrame(columns=['name', 'market', 'city', 'state_code', 'country_code', 'status', 'funding_total_usd', 'founded_year', 'funding_rounds', 'category_list'])

# Initialize ChatBot
chatbot = CompanyChatbot(df)
print("🤖 Chatbot initialized")

@app.get("/")
def home():
    return {
        "message": "Knowledge Graph API is running!",
        "companies_loaded": len(df),
        "columns": list(df.columns)[:10]
    }

@app.get("/search")
def search(q: str, limit: int = 100000):  # Show all (might be slow)
    """Search companies by name, city, market, state, or country"""
    
    try:
        if df.empty:
            return {"query": q, "results": [], "count": 0, "error": "No data loaded"}
        
        q_lower = q.lower().strip()
        
        # If search is empty, return all companies
        if q_lower == "":
            results_df = df.head(limit)
            print(f"📊 Empty search - returning first {len(results_df)} companies")
        else:
            # FIRST: Try exact name match (most relevant)
            cleaned_names = df['name'].astype(str).str.lower().str.replace('#', '').str.replace('@', '').str.replace('&', '').str.strip()
            exact_mask = cleaned_names == q_lower
            exact_results = df[exact_mask]
            
            if len(exact_results) > 0:
                results_df = exact_results.head(limit)
                print(f"✅ Exact match found: {len(exact_results)} companies for '{q}'")
            else:
                # Otherwise, do partial search
                mask = pd.Series([False] * len(df))
                
                if 'name' in df.columns:
                    mask = mask | df['name'].fillna('').astype(str).str.lower().str.contains(q_lower, na=False)
                if 'city' in df.columns:
                    mask = mask | df['city'].fillna('').astype(str).str.lower().str.contains(q_lower, na=False)
                if 'market' in df.columns:
                    mask = mask | df['market'].fillna('').astype(str).str.lower().str.contains(q_lower, na=False)
                if 'state_code' in df.columns:
                    mask = mask | df['state_code'].fillna('').astype(str).str.lower().str.contains(q_lower, na=False)
                if 'country_code' in df.columns:
                    mask = mask | df['country_code'].fillna('').astype(str).str.lower().str.contains(q_lower, na=False)
                
                results_df = df[mask].head(limit)
                print(f"🔍 Partial match found: {len(results_df)} companies for '{q}'")
        
        # Build results
        results = []
        for _, row in results_df.iterrows():
            market_val = str(row.get('market', 'N/A')).strip()
            if market_val == '' or market_val == 'nan':
                market_val = 'N/A'
                
            results.append({
                "name": str(row.get('name', 'N/A')),
                "market": market_val,
                "city": str(row.get('city', 'N/A')),
                "state": str(row.get('state_code', 'N/A')),
                "country": str(row.get('country_code', 'N/A')),
                "status": str(row.get('status', 'N/A')),
                "funding_total_usd": str(row.get('funding_total_usd', '0')),
                "founded_year": str(row.get('founded_year', 'N/A')),
                "funding_rounds": str(row.get('funding_rounds', '0')),
                "category_list": str(row.get('category_list', 'N/A'))
            })
        
        return {
            "query": q,
            "results": results,
            "count": len(results)
        }
    
    except Exception as e:
        print(f"❌ Search error: {e}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e), "query": q}
        )
@app.get("/stats")
def stats():
    """Get basic statistics"""
    try:
        if df.empty:
            return {"error": "No data loaded"}
        
        return {
            "total_companies": len(df),
            "total_industries": int(df['market'].nunique()) if 'market' in df.columns else 0,
            "operating_companies": int(len(df[df['status'] == 'operating'])) if 'status' in df.columns else 0,
            "acquired_companies": int(len(df[df['status'] == 'acquired'])) if 'status' in df.columns else 0,
            "closed_companies": int(len(df[df['status'] == 'closed'])) if 'status' in df.columns else 0,
            "countries": int(df['country_code'].nunique()) if 'country_code' in df.columns else 0,
            "states": int(df['state_code'].nunique()) if 'state_code' in df.columns else 0,
            "markets": int(df['market'].nunique()) if 'market' in df.columns else 0
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/markets")
def markets(limit: int = 10):
    """Get top markets"""
    try:
        if df.empty or 'market' not in df.columns:
            return {"top_markets": []}
        
        market_counts = df['market'].value_counts().head(limit)
        
        return {
            "top_markets": [
                {"market": str(market), "count": int(count)} 
                for market, count in market_counts.items()
            ]
        }
    except Exception as e:
        return {"error": str(e)}
    
@app.get("/industry-trends")
def industry_trends(limit: int = 10):
    """Get industry growth trends over time"""
    try:
        if df.empty or 'market' not in df.columns or 'founded_year' not in df.columns:
            return {"error": "No data loaded", "trends": []}
        
        # Filter valid years (1980-2014)
        valid_years = df[df['founded_year'].between(1980, 2014)]
        
        # Get top industries by total companies
        top_industries = valid_years['market'].value_counts().head(limit).index.tolist()
        
        # Calculate year-by-year growth for each industry
        trends = []
        for industry in top_industries:
            industry_data = valid_years[valid_years['market'] == industry]
            yearly_counts = industry_data.groupby('founded_year').size().reset_index(name='count')
            
            # Fill missing years with 0
            all_years = pd.DataFrame({'founded_year': range(1980, 2015)})
            yearly_counts = all_years.merge(yearly_counts, on='founded_year', how='left').fillna(0)
            yearly_counts['count'] = yearly_counts['count'].astype(int)
            
            # Calculate growth percentage
            total = yearly_counts['count'].sum()
            growth = yearly_counts['count'].tolist()
            
            trends.append({
                "industry": industry,
                "total_companies": int(total),
                "yearly_data": [
                    {"year": int(row['founded_year']), "count": int(row['count'])}
                    for _, row in yearly_counts.iterrows()
                ]
            })
        
        # Sort by total companies
        trends.sort(key=lambda x: x['total_companies'], reverse=True)
        
        return {
            "trends": trends,
            "years": list(range(1980, 2015))
        }
    
    except Exception as e:
        print(f"❌ Industry trends error: {e}")
        return {"error": str(e), "trends": []}

# NEW: ChatBot endpoint
@app.get("/chat")
def chat(q: str = Query(..., description="Your question")):
    """Chat with the AI assistant about companies"""
    try:
        response = chatbot.get_response(q)
        return response
    except Exception as e:
        print(f"❌ Chat error: {e}")
        return {
            "text": "Sorry, I encountered an error. Please try again.",
            "data": {"error": str(e)}
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)