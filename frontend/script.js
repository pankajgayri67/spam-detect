// --- Modal Popup Functions ---
function showModal(label, confidence, message) {
    const modal = document.getElementById('resultModal');
    const icon = document.getElementById('modalIcon');
    const title = document.getElementById('modalTitle');
    const msg = document.getElementById('modalMessage');
    const conf = document.getElementById('modalConfidence');
    const content = modal.querySelector('.modal-content');

    if (label === 'Spam') {
        icon.textContent = '🚨';
        title.textContent = 'SPAM DETECTED!';
        title.style.color = '#e74c3c';
        content.style.borderTop = '6px solid #e74c3c';
        msg.textContent = `This message appears to be spam.`;
    } else {
        icon.textContent = '✅';
        title.textContent = 'SAFE MESSAGE';
        title.style.color = '#2ecc71';
        content.style.borderTop = '6px solid #2ecc71';
        msg.textContent = `This message appears to be safe.`;
    }

    conf.textContent = `Confidence: ${confidence}`;
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('resultModal').style.display = 'none';
}

// Close modal on button click
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);

// Close modal on overlay click (click outside)
document.getElementById('resultModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

document.getElementById('checkBtn').addEventListener('click', async () => {
    const messageText = document.getElementById('messageInput').value.trim();
    const resultDiv = document.getElementById('result');

    //Validation check
    if (!messageText) {
        alert('Please enter a message first!');
        return;
    }

    //loading state UI
    resultDiv.style.display = 'block';
    resultDiv.className = 'result-box'; 
    resultDiv.style.backgroundColor = '#eee';
    resultDiv.style.color = '#333';
    resultDiv.innerText = 'Analyzing...';

    try {
        //Make HTTP POST request to local Flask API
        const response = await fetch('http://127.0.0.1:5001/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: messageText })
        });

        const data = await response.json();

        //Update UI based on API response
        if (response.ok) {
            // Show the colored popup modal instead
            showModal(data.label, data.confidence, messageText);
            
            // Also update inline result box for reference
            if (data.label === 'Spam') {
                resultDiv.className = 'result-box spam';
                resultDiv.innerHTML = `🚨 ALERT: SPAM (${data.confidence} Match)`;
            } else {
                resultDiv.className = 'result-box ham';
                resultDiv.innerHTML = `✅ SAFE: NOT SPAM (${data.confidence} Match)`;
            }
        } else {
            resultDiv.innerText = `Error: ${data.error || 'Server issue'}`;
        }

    } catch (error) {
        console.error('Error connecting to backend:', error);
        resultDiv.innerText = 'Error: Cannot connect to Python backend.';
    }
});
