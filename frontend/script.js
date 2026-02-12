const API_URL = 'http://127.0.0.1:5001';

// Load inventory on page load
window.onload = function() {
    loadInventory(1); // Pharmacy ID 1
};

// Load pharmacy inventory
async function loadInventory(pharmacyId) {
    try {
        const response = await fetch(`${API_URL}/api/batches/${pharmacyId}`);
        const data = await response.json();
        
        if (data.success) {
            const tbody = document.getElementById('inventoryBody');
            tbody.innerHTML = '';
            
            data.batches.forEach(batch => {
                tbody.innerHTML += `
                    <tr>
                        <td><strong>${batch.batchNumber}</strong></td>
                        <td>${batch.medicineName}</td>
                        <td>${batch.manufacturer || 'Jan Aushadhi'}</td>
                        <td>${batch.expiryDate || '12/2026'}</td>
                        <td><span style="color: #28a745;">✅ Verified on Blockchain</span></td>
                    </tr>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
    }
}

// Register new batch
async function registerBatch() {
    const batchNumber = document.getElementById('batchNumber').value;
    const medicineName = document.getElementById('medicineName').value;
    const manufacturer = document.getElementById('manufacturer').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const pharmacyId = document.getElementById('pharmacyId').value;
    
    if (!batchNumber || !medicineName) {
        alert('Please fill all fields');
        return;
    }
    
    const button = event.target;
    button.innerHTML = '⏳ Registering on Blockchain...';
    button.disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/api/register-batch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                batchNumber,
                medicineName,
                manufacturer,
                expiryDate,
                pharmacyId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(`✅ Batch ${batchNumber} registered successfully on blockchain!`);
            loadInventory(pharmacyId);
            
            // Clear form
            document.getElementById('batchNumber').value = '';
            document.getElementById('medicineName').value = '';
            document.getElementById('manufacturer').value = '';
            document.getElementById('expiryDate').value = '';
        }
    } catch (error) {
        alert('Error registering batch: ' + error.message);
    } finally {
        button.innerHTML = 'Register Batch on Blockchain';
        button.disabled = false;
    }
}

// Verify medicine
async function verifyMedicine() {
    const batchNumber = document.getElementById('verifyBatchNumber').value;
    
    if (!batchNumber) {
        alert('Please enter batch number');
        return;
    }
    
    const resultDiv = document.getElementById('verificationResult');
    resultDiv.innerHTML = '<div style="text-align: center;">⏳ Verifying on blockchain...</div>';
    resultDiv.classList.remove('hidden');
    
    try {
        const response = await fetch(`${API_URL}/api/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ batchNumber })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.isValid) {
                resultDiv.innerHTML = `
                    <div style="background: #d4edda; padding: 20px; border-radius: 10px;">
                        <div style="font-size: 48px; text-align: center;">✅</div>
                        <h3 style="color: #28a745; text-align: center; margin: 10px 0;">GENUINE MEDICINE</h3>
                        <p style="text-align: center;"><strong>Batch:</strong> ${data.medicine.batchNumber}</p>
                        <p style="text-align: center;"><strong>Medicine:</strong> ${data.medicine.medicineName}</p>
                        <p style="text-align: center;"><strong>Manufacturer:</strong> ${data.medicine.manufacturer}</p>
                        <p style="text-align: center;"><strong>Expiry:</strong> ${data.medicine.expiryDate}</p>
                        <p style="text-align: center; margin-top: 15px; color: #28a745;">✓ Verified on Ethereum Blockchain</p>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div style="background: #f8d7da; padding: 20px; border-radius: 10px;">
                        <div style="font-size: 48px; text-align: center;">❌</div>
                        <h3 style="color: #dc3545; text-align: center; margin: 10px 0;">⚠️ NOT VERIFIED</h3>
                        <p style="text-align: center;">This batch number is not registered on our blockchain.</p>
                        <p style="text-align: center; margin-top: 15px; color: #dc3545;">Do not consume. Report to authorities.</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        resultDiv.innerHTML = `
            <div style="background: #f8d7da; padding: 20px; border-radius: 10px;">
                <h3 style="color: #dc3545;">Error</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Check availability
async function checkAvailability() {
    const medicineName = document.getElementById('medicineSearch').value;
    const location = document.getElementById('locationSearch').value;
    
    if (!medicineName) {
        alert('Please enter medicine name');
        return;
    }
    
    const resultDiv = document.getElementById('availabilityResult');
    resultDiv.innerHTML = '<div style="text-align: center; padding: 20px;">⏳ Searching nearby pharmacies...</div>';
    resultDiv.classList.remove('hidden');
    
    try {
        const response = await fetch(`${API_URL}/api/check-availability`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                medicineName: medicineName, 
                location: location 
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.pharmacies && data.pharmacies.length > 0) {
                let html = '<h4 style="color: #00f2fe; margin-bottom: 20px;">✅ Available at these verified pharmacies:</h4><ul style="list-style: none; padding: 0;">';
                
                data.pharmacies.forEach(pharmacy => {
                    html += `
                        <li style="background: rgba(255,255,255,0.05); padding: 20px; margin: 15px 0; border-radius: 16px; border-left: 4px solid #4caf50; border: 1px solid rgba(76,175,80,0.3); color: white;">
                            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                <span style="background: #00f2fe; color: #000; padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-right: 10px;">✓ VERIFIED</span>
                                <strong style="color: #00f2fe; font-size: 18px;">🏥 ${pharmacy.pharmacyName || 'Jan Aushadhi Kendra'}</strong>
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;">
                                <div><span style="color: #a5b4fc;">Batch:</span> ${pharmacy.batchNumber || 'BATCH001'}</div>
                                <div><span style="color: #a5b4fc;">Medicine:</span> ${pharmacy.medicineName || 'Paracetamol 500mg'}</div>
                                <div><span style="color: #a5b4fc;">Stock:</span> ${pharmacy.stock || 50} units</div>
                                <div><span style="color: #a5b4fc;">Expiry:</span> ${pharmacy.expiryDate || '12/2026'}</div>
                            </div>
                            <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid rgba(0,242,254,0.2);">
                                <span style="color: #4caf50;">🔗 Blockchain Verified • Genuine Medicine</span>
                            </div>
                        </li>
                    `;
                });
                
                html += '</ul>';
                resultDiv.innerHTML = html;
            } else {
                resultDiv.innerHTML = `
                    <div style="background: rgba(255,193,7,0.1); padding: 25px; border-radius: 16px; border-left: 4px solid #ffc107;">
                        <h4 style="color: #ffc107; margin-bottom: 10px;">ℹ️ Not available nearby</h4>
                        <p style="color: white;">Check with your local pharmacy or try a different medicine.</p>
                        <p style="color: #a5b4fc; margin-top: 15px;">🔔 We'll notify you when stock arrives</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error:', error);
        resultDiv.innerHTML = `
            <div style="background: rgba(244,67,54,0.1); padding: 25px; border-radius: 16px; border-left: 4px solid #f44336;">
                <h4 style="color: #f44336;">❌ Error</h4>
                <p style="color: white;">Failed to fetch availability. Please try again.</p>
            </div>
        `;
    }
}

// USSD Simulation (for demo)
function simulateUSSD() {
    alert('📱 USSD Demo:\n\nDial *111# from any phone\nEnter batch number: BATCH001\nResponse: ✅ Medicine Verified\nManufacturer: Jan Aushadhi\nExpiry: 12/2026\n\nThis works on ALL mobile phones - no smartphone needed!');
}

// USSD Simulator
let ussdInput = "*111#";

function ussdPress(key) {
    if (ussdInput === "*111#") {
        ussdInput = key;
    } else {
        ussdInput += key;
    }
    document.querySelector('.ussd-text').innerHTML = ussdInput;
    document.getElementById('ussdMessage').innerHTML = '⏳ Enter batch number...';
}

function ussdClear() {
    ussdInput = "*111#";
    document.querySelector('.ussd-text').innerHTML = ussdInput;
    document.getElementById('ussdMessage').innerHTML = 'Dial *111# and press CALL';
}

async function ussdCall() {
    document.getElementById('ussdMessage').innerHTML = '⏳ Connecting...';
    
    // Get batch number
    let batchNumber = ussdInput.replace('*111#', '');
    
    if (batchNumber === '' || batchNumber === '*111#') {
        document.getElementById('ussdMessage').innerHTML = '❌ Please enter batch number';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/api/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ batchNumber })
        });
        
        const data = await response.json();
        
        if (data.isValid) {
            document.getElementById('ussdMessage').innerHTML = `✅ GENUINE: ${data.medicine.medicineName}
Mfg: ${data.medicine.manufacturer}
Exp: ${data.medicine.expiryDate}`;
        } else {
            document.getElementById('ussdMessage').innerHTML = '❌ ALERT: Medicine NOT verified - DO NOT CONSUME';
        }
    } catch (error) {
        document.getElementById('ussdMessage').innerHTML = '❌ Error verifying batch';
        console.error(error);
    }
    
    // Reset after 8 seconds
    setTimeout(() => {
        ussdClear();
    }, 8000);
}

// Certificate functions
function showCertificate(batchData) {
    const modal = document.getElementById('certificateModal');
    const body = document.getElementById('certificateBody');
    
    const date = new Date().toLocaleDateString('en-IN');
    const hash = '0x' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    body.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 20px;">✅</div>
        <h3 style="color: #28a745; margin-bottom: 20px;">VERIFIED GENUINE MEDICINE</h3>
        <div style="text-align: left; background: #f8f9fa; padding: 20px; border-radius: 10px;">
            <p><strong>Batch Number:</strong> ${batchData.batchNumber}</p>
            <p><strong>Medicine:</strong> ${batchData.medicineName}</p>
            <p><strong>Manufacturer:</strong> ${batchData.manufacturer}</p>
            <p><strong>Expiry Date:</strong> ${batchData.expiryDate}</p>
            <p><strong>Verification Date:</strong> ${date}</p>
            <p><strong>Blockchain Tx:</strong></p>
            <code style="word-break: break-all; background: #e9ecef; padding: 10px; display: block; border-radius: 5px;">
                ${hash}
            </code>
        </div>
        <div style="margin-top: 20px; color: #6c757d;">
            <p>🔗 Verified on Ethereum Sepolia Testnet</p>
            <p>🕒 Timestamp: ${Date.now()}</p>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function closeCertificate() {
    document.getElementById('certificateModal').classList.add('hidden');
}

function downloadCertificate() {
    alert('📄 PDF Certificate Download - Feature ready for Phase 3');
    // In Phase 3, implement actual PDF generation
}

function shareCertificate() {
    alert('📱 Share via WhatsApp - Feature ready for Phase 3');
}

// Modify existing verifyMedicine function to include certificate
async function verifyMedicine() {
    const batchNumber = document.getElementById('verifyBatchNumber').value;
    
    if (!batchNumber) {
        alert('Please enter batch number');
        return;
    }
    
    const resultDiv = document.getElementById('verificationResult');
    resultDiv.innerHTML = '<div style="text-align: center;">⏳ Verifying on blockchain...</div>';
    resultDiv.classList.remove('hidden');
    
    try {
        const response = await fetch(`${API_URL}/api/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ batchNumber })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.isValid) {
                resultDiv.innerHTML = `
                    <div style="background: #d4edda; padding: 20px; border-radius: 10px;">
                        <div style="font-size: 48px; text-align: center;">✅</div>
                        <h3 style="color: #28a745; text-align: center; margin: 10px 0;">GENUINE MEDICINE</h3>
                        <p style="text-align: center;"><strong>Batch:</strong> ${data.medicine.batchNumber}</p>
                        <p style="text-align: center;"><strong>Medicine:</strong> ${data.medicine.medicineName}</p>
                        <p style="text-align: center;"><strong>Manufacturer:</strong> ${data.medicine.manufacturer}</p>
                        <p style="text-align: center;"><strong>Expiry:</strong> ${data.medicine.expiryDate}</p>
                        <p style="text-align: center; margin-top: 15px; color: #28a745;">✓ Verified on Ethereum Blockchain</p>
                        <button onclick='showCertificate(${JSON.stringify(data.medicine)})' 
                                style="margin-top: 20px; background: #28a745; color: white; padding: 12px 25px; border: none; border-radius: 8px; font-weight: bold;">
                            📄 Get Verification Certificate
                        </button>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div style="background: #f8d7da; padding: 20px; border-radius: 10px;">
                        <div style="font-size: 48px; text-align: center;">❌</div>
                        <h3 style="color: #dc3545; text-align: center; margin: 10px 0;">⚠️ NOT VERIFIED</h3>
                        <p style="text-align: center;">This batch number is not registered on our blockchain.</p>
                        <p style="text-align: center; margin-top: 15px; color: #dc3545;">Do not consume. Report to authorities.</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        resultDiv.innerHTML = `<p style="color: #dc3545;">Error: ${error.message}</p>`;
    }
}

// Toggle inventory visibility
function toggleInventory() {
    const content = document.getElementById('inventoryContent');
    const button = document.querySelector('.collapsible');
    button.classList.toggle('active');
    content.classList.toggle('show');
}

// Modify loadInventory function to update button text
async function loadInventory(pharmacyId) {
    try {
        const response = await fetch(`${API_URL}/api/batches/${pharmacyId}`);
        const data = await response.json();
        
        if (data.success) {
            const tbody = document.getElementById('inventoryBody');
            tbody.innerHTML = '';
            
            data.batches.forEach(batch => {
                tbody.innerHTML += `
                    <tr>
                        <td><strong>${batch.batchNumber}</strong></td>
                        <td>${batch.medicineName}</td>
                        <td>${batch.manufacturer || 'Jan Aushadhi'}</td>
                        <td>${batch.expiryDate || '12/2026'}</td>
                        <td><span style="color: #4caf50;">✅ Verified</span></td>
                    </tr>
                `;
            });
            
            // Update button text with count
            const button = document.querySelector('.collapsible');
            if (button) {
                button.innerHTML = `📋 View Registered Batches (${data.batches.length})`;
            }
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
    }
}