#!/usr/bin/env python3
import requests
import json
import os

BASE_URL = "http://localhost:5000/api"

# Step 1: Login
print("Step 1: Logging in...")
login_data = {
    "email": "admin@moviestream.com",
    "password": "Admin123!"
}

login_response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
if login_response.status_code != 200:
    print(f"Login failed: {login_response.text}")
    exit(1)

token = login_response.json()["token"]
print(f"✅ Login successful!")
print(f"Token: {token[:50]}...")

# Step 2: Create test files
print("\nStep 2: Creating test files...")
test_video1_path = "/tmp/episode1.mp4"
with open(test_video1_path, 'wb') as f:
    f.write(b'TEST VIDEO CONTENT FOR EPISODE 1' * 1000)
print(f"✅ Created test video: {test_video1_path}")

test_video2_path = "/tmp/episode2.mp4"
with open(test_video2_path, 'wb') as f:
    f.write(b'TEST VIDEO CONTENT FOR EPISODE 2' * 1000)
print(f"✅ Created test video: {test_video2_path}")

test_thumbnail_path = "/tmp/series-thumb.jpg"
with open(test_thumbnail_path, 'wb') as f:
    f.write(b'SERIES THUMBNAIL CONTENT' * 100)
print(f"✅ Created test thumbnail: {test_thumbnail_path}")

# Step 3: Upload series
print("\nStep 3: Uploading series...")

series_data = {
    "title": "Test Series from Python",
    "description": "This is a test series uploaded via Python script",
    "genre": "Action",
    "releaseYear": 2024,
    "episodes": [
        {
            "seasonNumber": 1,
            "episodeNumber": 1,
            "title": "Episode 1 - The Beginning",
            "description": "First episode of the series",
            "duration": 45
        },
        {
            "seasonNumber": 1,
            "episodeNumber": 2,
            "title": "Episode 2 - The Journey",
            "description": "Second episode of the series",
            "duration": 48
        }
    ]
}

# Prepare files for upload using a simpler approach
files = [
    ('seriesData', (None, json.dumps(series_data), 'application/json')),
    ('thumbnail', ('series-thumb.jpg', open(test_thumbnail_path, 'rb'), 'image/jpeg')),
    ('episodes', ('episode1.mp4', open(test_video1_path, 'rb'), 'video/mp4')),
    ('episodes', ('episode2.mp4', open(test_video2_path, 'rb'), 'video/mp4'))
]

headers = {
    "Authorization": f"Bearer {token}"
}

print("Sending upload request...")
try:
    upload_response = requests.post(
        f"{BASE_URL}/series/upload",
        files=files,
        headers=headers
    )
    
    if upload_response.status_code == 201:
        print(f"\n✅ Series uploaded successfully!")
        print(f"Response: {json.dumps(upload_response.json(), indent=2)}")
    else:
        print(f"\n❌ Upload failed with status {upload_response.status_code}")
        print(f"Response: {upload_response.text}")
        
except Exception as e:
    print(f"\n❌ Error during upload: {e}")
finally:
    # Close all file handles
    for file_tuple in files:
        if len(file_tuple) > 2 and hasattr(file_tuple[2], 'close'):
            file_tuple[2].close()
