const fs = require('fs');
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testUpload() {
    try {
        // Step 1: Login
        console.log('Step 1: Logging in...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@moviestream.com',
            password: 'Admin123!'
        });
        
        const token = loginResponse.data.token;
        console.log('✅ Login successful!');
        console.log(`Token: ${token.substring(0, 50)}...`);
        
        // Step 2: Create test files
        console.log('\nCreating test files...');
        fs.writeFileSync('/tmp/test_video.mp4', 'TEST VIDEO CONTENT');
        fs.writeFileSync('/tmp/test_thumbnail.jpg', 'TEST THUMBNAIL CONTENT');
        console.log('✅ Test files created');
        
        // Step 3: Upload movie
        console.log('\nStep 2: Uploading movie...');
        
        const formData = new FormData();
        formData.append('movieData', JSON.stringify({
            title: 'Test Movie from Node',
            description: 'Test Description',
            genre: 'Action',
            releaseYear: 2024,
            duration: 120,
            rating: 8.5
        }));
        formData.append('video', fs.createReadStream('/tmp/test_video.mp4'));
        formData.append('thumbnail', fs.createReadStream('/tmp/test_thumbnail.jpg'));
        
        const uploadResponse = await axios.post(`${BASE_URL}/movies/upload`, formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        
        console.log('✅ Movie uploaded successfully!');
        console.log('Response:', uploadResponse.data);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

testUpload();
