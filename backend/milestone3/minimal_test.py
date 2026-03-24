"""
Minimal test for Gemini models
"""

from google import genai
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get API key
api_key = os.getenv("GEMINI_API_KEY")
print(f"🔑 API Key starts with: {api_key[:10]}...")

# Initialize client
client = genai.Client(api_key=api_key)

print("\n" + "="*60)
print("🔍 TESTING AVAILABLE GEMINI MODELS")
print("="*60)

# Try different models
models_to_try = [
    "gemini-1.5-flash",
    "gemini-1.5-flash-001",
    "gemini-1.5-pro",
    "gemini-1.5-pro-001",
    "gemini-pro",
    "gemini-1.0-pro"
]

for model_name in models_to_try:
    print(f"\n🔍 Testing {model_name}...")
    try:
        response = client.models.generate_content(
            model=model_name,
            contents="Say hello in one word"
        )
        print(f"✅ SUCCESS: {response.text}")
        print(f"   ✅ {model_name} WORKS!")
    except Exception as e:
        print(f"❌ Failed: {e}")

print("\n" + "="*60)
print("✅ Test complete!")