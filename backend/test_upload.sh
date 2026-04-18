#!/bin/bash

echo "Step 1: Logging in..."

# Login and get token
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@moviestream.com","password":"Admin123!"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed"
    echo $LOGIN_RESPONSE
    exit 1
fi

echo "✅ Login successful!"
echo "Token: ${TOKEN:0:50}..."

# Create test files
echo -e "\nCreating test files..."
echo "TEST VIDEO CONTENT" > /tmp/test_video.mp4
echo "TEST THUMBNAIL CONTENT" > /tmp/test_thumbnail.jpg
echo "✅ Test files created"

# Upload movie
echo -e "\nStep 2: Uploading movie..."

UPLOAD_RESPONSE=$(curl -s -X POST http://localhost:5000/api/movies/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "movieData={\"title\":\"Test Movie from Bash\",\"description\":\"Test Description\",\"genre\":\"Action\",\"releaseYear\":2024,\"duration\":120,\"rating\":8.5}" \
  -F "video=@/tmp/test_video.mp4" \
  -F "thumbnail=@/tmp/test_thumbnail.jpg")

echo "Upload response:"
echo $UPLOAD_RESPONSE | python3 -m json.tool 2>/dev/null || echo $UPLOAD_RESPONSE
