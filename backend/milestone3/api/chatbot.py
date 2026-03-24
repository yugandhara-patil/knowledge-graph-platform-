# backend/milestone3/api/chatbot.py
import pandas as pd
import re

class CompanyChatbot:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        
    def get_response(self, user_input: str):
        """Generate response to user question"""
        # Clean the input - remove punctuation and extra spaces
        user_input = user_input.lower().strip()
        # Remove question marks, exclamation marks, periods, etc.
        user_input = re.sub(r'[?\!\.\'\"]', '', user_input)
        user_input = user_input.strip()
        
        print(f"🤖 Cleaned input: {user_input}")  # Debug print
        
        # Detect intent and respond
        # Check for combined search "X in Y" first
        if re.search(r'(?:show|find|list)\s+(.+?)\s+in\s+(.+)', user_input):
            return self._search_companies_by_location(user_input)
        
        # Check for "show me X companies" pattern
        elif re.search(r'(?:show|find|list)\s+(.+?)\s+companies', user_input):
            return self._search_companies_by_industry(user_input)
        
        elif any(word in user_input for word in ['when', 'founded', 'year', 'established']):
            return self._get_founded_year(user_input)
        
        elif any(word in user_input for word in ['funding', 'money', 'raised', 'investment', 'how much']):
            return self._get_funding_info(user_input)
        
        elif any(word in user_input for word in ['status', 'acquired', 'operating', 'active']):
            return self._get_status_info(user_input)
        
        elif any(word in user_input for word in ['industry', 'market', 'sector', 'what does', 'what is']):
            return self._get_industry_info(user_input)
        
        elif any(word in user_input for word in ['where', 'location', 'based', 'city', 'headquartered']):
            return self._get_location_info(user_input)
        
        elif any(word in user_input for word in ['compare', 'versus', 'vs', 'difference']):
            return self._compare_companies(user_input)
        
        elif any(word in user_input for word in ['top', 'highest', 'most']):
            return self._get_top_companies(user_input)
        
        elif any(word in user_input for word in ['stats', 'statistics', 'summary', 'how many']):
            return self._get_statistics()
        
        else:
            return self._general_search(user_input)
    
    def _extract_company_name(self, query):
        """Extract company name from query by removing common words"""
        # Common stop words to remove
        stop_words = [
            'what', 'is', 'the', 'funding', 'of', 'for', 'about', 'tell', 'me', 
            'when', 'was', 'founded', 'year', 'established', 'how', 'much', 'did', 
            'raise', 'status', 'where', 'location', 'based', 'industry', 'market',
            'does', 'do', 'show', 'find', 'list', 'companies', 'in', 'and', 'vs',
            'versus', 'compare', 'difference', 'between', 'top', 'highest', 'most',
            'funded', 'money', 'investment', 'raised', 'operating', 'acquired',
            'active', 'sector', 'city', 'headquartered', 'tell', 'about', 'give',
            'me', 'please', 'can', 'you', 'what', 'is', 'the', 'of', 'for'
        ]
        
        # Split into words and filter
        words = query.split()
        company_words = [w for w in words if w not in stop_words and len(w) > 1]
        
        if company_words:
            # Try different combinations to find a company
            for i in range(len(company_words), 0, -1):
                potential_name = ' '.join(company_words[:i])
                # Check if this matches any company
                mask = self.df['name'].astype(str).str.lower().str.contains(potential_name, na=False)
                if mask.any():
                    return potential_name
            return company_words[0]
        
        return None
    
    def _find_company(self, company_name):
        """Find company by name with partial matching"""
        if not company_name:
            return None
        
        # Try exact match first
        mask = self.df['name'].astype(str).str.lower() == company_name.lower()
        if mask.any():
            return self.df[mask].iloc[0]
        
        # Try contains match
        mask = self.df['name'].astype(str).str.lower().str.contains(company_name.lower(), na=False)
        if mask.any():
            return self.df[mask].iloc[0]
        
        # Try word match (first word of company name)
        first_word = company_name.split()[0] if ' ' in company_name else company_name
        mask = self.df['name'].astype(str).str.lower().str.contains(first_word, na=False)
        if mask.any():
            return self.df[mask].iloc[0]
        
        return None
    
    def _search_companies_by_location(self, query):
        """Search: Show me X companies in Y location"""
        try:
            match = re.search(r'(?:show|find|list)\s+(.+?)\s+in\s+(.+)', query, re.IGNORECASE)
            if match:
                search_term = match.group(1).strip()
                location = match.group(2).strip()
                
                # Remove the word "companies" if present
                search_term = search_term.replace('companies', '').strip()
                
                # Search by industry
                results = self.df[self.df['market'].astype(str).str.contains(search_term, case=False, na=False)]
                
                # Filter by location (city or state)
                results = results[results['city'].astype(str).str.contains(location, case=False, na=False)]
                
                if len(results) > 0:
                    companies = results['name'].head(5).tolist()
                    return {
                        "text": f"📍 Found **{len(results)}** companies in **{location.title()}** for **{search_term}**.\n\nTop companies: {', '.join(companies)}",
                        "query": f"{search_term} {location}"
                    }
                else:
                    return {"text": f"❌ No companies found for '{search_term}' in '{location}'"}
            
            return {"text": "🔍 Try: 'Show me AI companies in California'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _search_companies_by_industry(self, query):
        """Search: Show me X companies (without location)"""
        try:
            match = re.search(r'(?:show|find|list)\s+(.+?)\s+companies', query, re.IGNORECASE)
            if match:
                industry = match.group(1).strip()
                
                # Search by market
                results = self.df[self.df['market'].astype(str).str.contains(industry, case=False, na=False)]
                
                if len(results) > 0:
                    companies = results['name'].head(5).tolist()
                    return {
                        "text": f"🏭 Found **{len(results)}** companies in **{industry}** industry.\n\nTop companies: {', '.join(companies)}",
                        "query": industry
                    }
                else:
                    return {"text": f"❌ No companies found in '{industry}' industry"}
            
            return {"text": "🔍 Try: 'Show me AI companies' or 'Find Biotech companies'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_founded_year(self, query):
        """Get founding year of a company"""
        try:
            company_name = self._extract_company_name(query)
            if not company_name:
                return {"text": "❌ Please specify a company name. Example: 'When was Tesla founded?'"}
            
            company = self._find_company(company_name)
            if company is not None:
                year = company.get('founded_year', 'Unknown')
                if pd.isna(year) or year == 'N/A' or year == 'nan':
                    year = 'Unknown'
                return {
                    "text": f"📅 **{company['name']}** was founded in **{year}**.",
                    "query": company['name']
                }
            
            return {"text": f"❌ Couldn't find a company matching '{company_name}'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_funding_info(self, query):
        """Get funding information of a company"""
        try:
            company_name = self._extract_company_name(query)
            if not company_name:
                return {"text": "❌ Please specify a company name. Example: 'How much funding did Tesla raise?'"}
            
            company = self._find_company(company_name)
            if company is not None:
                funding = company.get('funding_total_usd', '0')
                if pd.isna(funding) or funding == 'nan':
                    funding = '0'
                return {
                    "text": f"💰 **{company['name']}** has raised **${funding}** in funding.",
                    "query": company['name']
                }
            
            return {"text": f"❌ Couldn't find a company matching '{company_name}'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_status_info(self, query):
        """Get status of a company"""
        try:
            company_name = self._extract_company_name(query)
            if not company_name:
                return {"text": "❌ Please specify a company name. Example: 'What is the status of Tesla?'"}
            
            company = self._find_company(company_name)
            if company is not None:
                status = company.get('status', 'Unknown')
                if pd.isna(status):
                    status = 'Unknown'
                
                emoji = "🟢" if status.lower() == 'operating' else "🟡" if status.lower() == 'acquired' else "🔴"
                return {
                    "text": f"{emoji} **{company['name']}** is currently **{status.upper()}**.",
                    "query": company['name']
                }
            
            return {"text": f"❌ Couldn't find a company matching '{company_name}'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_industry_info(self, query):
        """Get industry of a company"""
        try:
            company_name = self._extract_company_name(query)
            if not company_name:
                return {"text": "❌ Please specify a company name. Example: 'What industry is Tesla in?'"}
            
            company = self._find_company(company_name)
            if company is not None:
                industry = company.get('market', 'Unknown')
                if pd.isna(industry):
                    industry = 'Unknown'
                return {
                    "text": f"🏭 **{company['name']}** is in the **{industry}** industry.",
                    "query": company['name']
                }
            
            return {"text": f"❌ Couldn't find a company matching '{company_name}'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_location_info(self, query):
        """Get location of a company"""
        try:
            company_name = self._extract_company_name(query)
            if not company_name:
                return {"text": "❌ Please specify a company name. Example: 'Where is Tesla located?'"}
            
            company = self._find_company(company_name)
            if company is not None:
                city = company.get('city', 'Unknown')
                state = company.get('state_code', '')
                country = company.get('country_code', '')
                location = f"{city}, {state}, {country}".strip(", ")
                return {
                    "text": f"📍 **{company['name']}** is located in **{location}**.",
                    "query": company['name']
                }
            
            return {"text": f"❌ Couldn't find a company matching '{company_name}'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _compare_companies(self, query):
        """Compare two companies"""
        try:
            # Pattern: compare X and Y or X vs Y
            match = re.search(r'(?:compare|versus|vs)\s+(.+?)\s+(?:and|vs|versus)\s+(.+)', query, re.IGNORECASE)
            if match:
                company1_name = match.group(1).strip()
                company2_name = match.group(2).strip()
                
                company1 = self._find_company(company1_name)
                company2 = self._find_company(company2_name)
                
                if company1 is not None and company2 is not None:
                    return {
                        "text": f"⚖️ **Comparison: {company1['name']} vs {company2['name']}**\n\n"
                                f"| Attribute | {company1['name']} | {company2['name']} |\n"
                                f"|-----------|-------------|-------------|\n"
                                f"| Industry | {company1.get('market', 'N/A')} | {company2.get('market', 'N/A')} |\n"
                                f"| Location | {company1.get('city', 'N/A')} | {company2.get('city', 'N/A')} |\n"
                                f"| Status | {company1.get('status', 'N/A')} | {company2.get('status', 'N/A')} |\n"
                                f"| Funding | ${company1.get('funding_total_usd', '0')} | ${company2.get('funding_total_usd', '0')} |\n"
                                f"| Founded | {company1.get('founded_year', 'N/A')} | {company2.get('founded_year', 'N/A')} |",
                        "query": f"{company1['name']},{company2['name']}"
                    }
            
            return {"text": "⚖️ Try: 'Compare Tesla and SpaceX' or 'Compare Apple vs Google'"}
        except Exception as e:
            return {"text": f"❌ Error: {str(e)}"}
    
    def _get_top_companies(self, query):
        """Get top companies by funding"""
        try:
            # Convert funding column to numeric
            funding_series = self.df['funding_total_usd'].astype(str).str.replace('[\$,]', '', regex=True).str.replace(' ', '')
            funding_series = pd.to_numeric(funding_series, errors='coerce').fillna(0)
            
            # Sort by funding
            sorted_df = self.df.copy()
            sorted_df['funding_numeric'] = funding_series
            sorted_df = sorted_df.sort_values('funding_numeric', ascending=False)
            
            top = sorted_df.head(5)
            
            companies = []
            for _, row in top.iterrows():
                funding = row.get('funding_total_usd', '0')
                if pd.isna(funding) or funding == 'nan':
                    funding = '0'
                companies.append(f"{row['name']} (${funding})")
            
            return {
                "text": f"🏆 **Top 5 Companies by Funding**\n\n" + "\n".join([f"{i+1}. {c}" for i, c in enumerate(companies)]),
                "query": "top funded"
            }
        except Exception as e:
            return {"text": f"🏆 Try: 'Show top funded companies'"}
    
    def _get_statistics(self):
        """Get overall statistics"""
        try:
            total_funding_series = self.df['funding_total_usd'].astype(str).str.replace('[\$,]', '', regex=True).str.replace(' ', '')
            total_funding_series = pd.to_numeric(total_funding_series, errors='coerce').fillna(0)
            total_funding = total_funding_series.sum()
            
            return {
                "text": f"""📊 **Knowledge Graph Statistics**

• Total Companies: {len(self.df):,}
• Total Industries: {self.df['market'].nunique():,}
• Total Countries: {self.df['country_code'].nunique():,}
• Operating Companies: {len(self.df[self.df['status'] == 'operating']):,}
• Acquired Companies: {len(self.df[self.df['status'] == 'acquired']):,}
• Total Funding: ${total_funding / 1e9:.1f}B

Try asking:
• "Show me AI companies"
• "What is the status of Waywire?"
• "When was Tesla founded?"
• "Compare Tesla and SpaceX" """
            }
        except Exception as e:
            return {"text": f"📊 **Statistics**\n\nTotal Companies: {len(self.df):,}\n\nTry asking specific questions about companies!"}
    
    def _general_search(self, query):
        """General search for companies"""
        try:
            # Search in name, market, and city
            mask = (
                self.df['name'].astype(str).str.contains(query, case=False, na=False) |
                self.df['market'].astype(str).str.contains(query, case=False, na=False) |
                self.df['city'].astype(str).str.contains(query, case=False, na=False)
            )
            results = self.df[mask]
            
            if len(results) > 0:
                companies = results['name'].head(5).tolist()
                return {
                    "text": f"🔍 Found **{len(results)}** companies matching **{query}**.\n\nTop results: {', '.join(companies)}",
                    "query": query
                }
            
            return {
                "text": f"🤔 I'm not sure how to help with '{query}'.\n\nTry asking:\n• 'Show me AI companies'\n• 'What is the funding for Waywire?'\n• 'Compare Tesla and SpaceX'\n• 'Top funded companies'"
            }
        except Exception as e:
            return {"text": f"🤔 Try asking about companies, funding, or statistics!"}