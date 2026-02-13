import requests
import json

BASE_URL = "http://localhost:10000"

def test_health():
    """Test health check endpoint"""
    print("=== Testing Health Check ===")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    print()

def test_stats():
    """Test statistics endpoint"""
    print("=== Testing Statistics ===")
    response = requests.get(f"{BASE_URL}/api/stats")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    print()

def test_search():
    """Test search endpoint"""
    print("=== Testing Search ===")
    
    # Test với các tham số khác nhau
    test_cases = [
        {"name": "nguyen"},
        {"amount": "1000000"},
        {"content": "chuyen tien"},
        {"name": "nguyen", "amount": "1000000"},
        {"name": "nguyen", "content": "chuyen tien"},
        {"amount": "1000000", "content": "chuyen tien"},
        {"name": "nguyen", "amount": "1000000", "content": "chuyen tien"},
        {}  # Test không có tham số
    ]
    
    for i, params in enumerate(test_cases, 1):
        print(f"Test case {i}: {params}")
        response = requests.get(f"{BASE_URL}/api/query", params=params)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Results count: {len(data)}")
            if data:
                print(f"First result: {json.dumps(data[0], indent=2, ensure_ascii=False)}")
        else:
            print(f"Error: {response.json()}")
        print()

def test_reload():
    """Test reload endpoint"""
    print("=== Testing Reload ===")
    response = requests.post(f"{BASE_URL}/api/reload")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    print()

def test_home():
    """Test home endpoint"""
    print("=== Testing Home ===")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    print()

if __name__ == "__main__":
    print("Starting API tests...")
    print("Make sure the server is running on http://localhost:10000")
    print("=" * 50)
    
    try:
        test_home()
        test_health()
        test_stats()
        test_search()
        test_reload()
        
        print("All tests completed!")
        
    except requests.exceptions.ConnectionError:
        print("❌ Error: Cannot connect to server. Make sure the server is running!")
    except Exception as e:
        print(f"❌ Error: {e}") 