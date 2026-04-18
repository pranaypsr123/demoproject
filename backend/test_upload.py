#!/usr/bin/env python3
import requests
import json
import os

# Base URL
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
test_video_path = "/tmp/test_video.mp4"
if not os.path.exists(test_video_path):
    print("\nCreating a small test video file...")
    with open(test_video_path, 'wb') as f:
        f.write(b'TEST VIDEO CONTENT' * 1000)
    print(f"✅ Created test file at {test_video_path}")

test_thumbnail_path = "/tmp/test_thumbnail.jpg"
if not os.path.exists(test_thumbnail_path):
    print("Creating a test thumbnail...")
    with open(test_thumbnail_path, 'wb') as f:
        f.write(b'TEST THUMBNAIL CONTENT' * 100)
    print(f"✅ Created test thumbnail at {test_thumbnail_path}")

# Step 3: Upload movie
print("\nStep 2: Uploading movie...")
movie_data = {
    "title": "Test Movie from Python",
    "description": "This is a test movie uploaded via Python script",
    "genre": "Action",
    "releaseYear": 2024,
    "duration": 120,
    "rating": 8.5
}

# Prepare files for upload
files = {
    'movieData': (None, json.dumps(movie_data), 'application/json'),
}

# Add video file if it exists
with open(test_video_path, 'rb') as video_file:
    files['video'] = ('test_video.mp4', video_file, 'video/mp4')
    
    # Add thumbnail file if it exists
    with open(test_thumbnail_path, 'rb') as thumb_file:
        files['thumbnail'] = ('test_thumbnail.jpg', thumb_file, 'image/jpeg')
        
        headers = {
            "Authorization": f"Bearer {token}"
        }
        
        print("Sending upload request...")
        upload_response = requests.post(
            f"{BASE_URL}/movies/upload", 
            files=files, 
            headers=headers
        )
        
        if upload_response.status_code == 201:
            print(f"\n✅ Movie uploaded successfully!")
            print(f"Response: {upload_response.json()}")
        else:
            print(f"\n❌ Upload failed with status {upload_response.status_code}")
            print(f"Response: {upload_response.text}")
