"""
Step 9: Extract Entities from Investment Data
This script extracts unique companies, industries, countries, and regions
"""

import pandas as pd
import sys
import os

# Add path to import milestone1
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from milestone1.milestone1 import load_data

def load_investment_data():
    """Load the cleaned investment data"""
    csv_path = os.path.abspath(os.path.join(
        os.path.dirname(__file__), '../../../data/investments_VC.csv'
    ))
    
    print(f" Loading data from: {csv_path}")
    df = load_data(csv_path)
    print(f" Loaded {len(df)} companies")
    return df

def extract_companies(df):
    """Extract unique companies with their properties"""
    print("\n" + "="*50)
    print(" EXTRACTING COMPANIES")
    print("="*50)
    
    # Get unique companies (all rows are unique companies)
    companies = df[['name', 'funding_total_usd', 'funding_rounds', 'status']].copy()
    
    # Clean funding amount (remove commas and convert to number)
    companies['funding_total_usd'] = companies['funding_total_usd'].str.replace(',', '')
    companies['funding_total_usd'] = pd.to_numeric(companies['funding_total_usd'], errors='coerce')
    
    print(f" Total companies: {len(companies)}")
    print("\n First 5 companies:")
    print(companies.head())
    
    # Show statistics
    print("\n Company Status Distribution:")
    print(companies['status'].value_counts())
    
    return companies

def extract_industries(df):
    """Extract unique industries from category_list"""
    print("\n" + "="*50)
    print(" EXTRACTING INDUSTRIES")
    print("="*50)
    
    # Split the pipe-separated categories and collect unique ones
    all_industries = []
    for cat_list in df['category_list'].dropna():
        # Split by | and remove empty strings
        industries = [ind.strip() for ind in str(cat_list).split('|') if ind.strip()]
        all_industries.extend(industries)
    
    # Get unique industries
    unique_industries = sorted(set(all_industries))
    
    print(f" Total unique industries: {len(unique_industries)}")
    print("\n First 20 industries:")
    for i, ind in enumerate(unique_industries[:20]):
        print(f"  {i+1}. {ind}")
    
    # Count frequency of industries
    from collections import Counter
    industry_counts = Counter(all_industries)
    
    print("\nTop 10 most common industries:")
    top_10 = industry_counts.most_common(10)
    for ind, count in top_10:
        print(f"  • {ind}: {count} companies")
    
    return unique_industries, industry_counts

def extract_countries(df):
    """Extract unique countries"""
    print("\n" + "="*50)
    print(" EXTRACTING COUNTRIES")
    print("="*50)
    
    # Get unique countries
    unique_countries = df['country_code'].dropna().unique()
    unique_countries = sorted([c for c in unique_countries if c != '-'])
    
    print(f" Total unique countries: {len(unique_countries)}")
    print("\n Countries:")
    for i, country in enumerate(unique_countries):
        print(f"  {i+1}. {country}")
    
    # Count companies per country
    country_counts = df['country_code'].value_counts()
    print("\n Top 10 countries by number of companies:")
    top_countries = country_counts.head(10)
    for country, count in top_countries.items():
        if country != '-':
            print(f"  • {country}: {count} companies")
    
    return unique_countries, country_counts

def extract_regions(df):
    """Extract unique regions"""
    print("\n" + "="*50)
    print(" EXTRACTING REGIONS")
    print("="*50)
    
    # Get unique regions
    unique_regions = df['region'].dropna().unique()
    unique_regions = sorted([r for r in unique_regions if r != '-'])
    
    print(f" Total unique regions: {len(unique_regions)}")
    print("\n First 20 regions:")
    for i, region in enumerate(unique_regions[:20]):
        print(f"  {i+1}. {region}")
    
    # Count companies per region
    region_counts = df['region'].value_counts()
    print("\n Top 10 regions by number of companies:")
    top_regions = region_counts.head(10)
    for region, count in top_regions.items():
        if region != '-':
            print(f"  • {region}: {count} companies")
    
    return unique_regions, region_counts

def save_entities_to_files(companies, industries, countries, regions):
    """Save extracted entities to files for backup"""
    print("\n" + "="*50)
    print(" SAVING ENTITIES TO FILES")
    print("="*50)
    
    # Create data directory if it doesn't exist
    data_dir = os.path.join(os.path.dirname(__file__), '../data')
    os.makedirs(data_dir, exist_ok=True)
    
    # Save companies
    companies.to_csv(os.path.join(data_dir, 'companies.csv'), index=False)
    print(f" Saved {len(companies)} companies to companies.csv")
    
    # Save industries
    with open(os.path.join(data_dir, 'industries.txt'), 'w') as f:
        for ind in industries:
            f.write(f"{ind}\n")
    print(f" Saved {len(industries)} industries to industries.txt")
    
    # Save countries
    with open(os.path.join(data_dir, 'countries.txt'), 'w') as f:
        for country in countries:
            f.write(f"{country}\n")
    print(f" Saved {len(countries)} countries to countries.txt")
    
    # Save regions
    with open(os.path.join(data_dir, 'regions.txt'), 'w') as f:
        for region in regions:
            f.write(f"{region}\n")
    print(f"Saved {len(regions)} regions to regions.txt")

def main():
    print("\n" + "="*60)
    print(" STEP 9: EXTRACT ENTITIES FROM INVESTMENT DATA")
    print("="*60)
    
    # Load data
    df = load_investment_data()
    if df is None:
        return
    
    # Extract different entity types
    companies = extract_companies(df)
    industries, industry_counts = extract_industries(df)
    countries, country_counts = extract_countries(df)
    regions, region_counts = extract_regions(df)
    
    # Save to files
    save_entities_to_files(companies, industries, countries, regions)
    
    print("\n" + "="*60)
    print(" STEP 9 COMPLETE: Entities extracted successfully!")
    print("="*60)
    print("\n SUMMARY:")
    print(f"  • Companies: {len(companies)}")
    print(f"  • Industries: {len(industries)}")
    print(f"  • Countries: {len(countries)}")
    print(f"  • Regions: {len(regions)}")
    print("\n Next step: Create nodes in Neo4j (Step 10)")

if __name__ == "__main__":
    main()