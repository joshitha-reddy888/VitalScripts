const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// FIX CORS - Allow all connections
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// Mock database
let pharmacies = [
    { id: 1, name: "Jan Aushadhi Kendra - Delhi", verified: true },
    { id: 2, name: "City Medical Store - Mumbai", verified: true }
];

let inventory = [
    { batchNumber: "BATCH001", medicineName: "Paracetamol 500mg", pharmacyId: 1, stock: 50, manufacturer: "Jan Aushadhi", expiryDate: "12/2026" },
    { batchNumber: "BATCH002", medicineName: "Azithromycin 250mg", pharmacyId: 1, stock: 30, manufacturer: "Jan Aushadhi", expiryDate: "11/2026" },
    { batchNumber: "BATCH003", medicineName: "Amoxicillin 500mg", pharmacyId: 2, stock: 25, manufacturer: "Cipla", expiryDate: "10/2026" }
];

// API 1: Register batch
app.post('/api/register-batch', (req, res) => {
    console.log("Register request received:", req.body);
    const { batchNumber, medicineName, manufacturer, expiryDate, pharmacyId } = req.body;
    
    inventory.push({
        batchNumber,
        medicineName,
        manufacturer,
        expiryDate,
        pharmacyId: parseInt(pharmacyId),
        stock: 100
    });
    
    res.json({ success: true, message: "Batch registered successfully" });
});

// API 2: Verify medicine
app.post('/api/verify', (req, res) => {
    const { batchNumber } = req.body;
    const medicine = inventory.find(item => item.batchNumber === batchNumber);
    const isValid = medicine ? true : false;
    
    res.json({
        success: true,
        isValid,
        medicine: medicine || null,
        message: isValid ? "✅ Medicine is genuine" : "❌ Medicine NOT verified"
    });
});

// API 3: Check availability
app.post('/api/check-availability', (req, res) => {
    const { medicineName } = req.body;
    
    const available = inventory.filter(
        item => item.medicineName.toLowerCase().includes(medicineName.toLowerCase())
    ).map(item => ({
        ...item,
        pharmacyName: pharmacies.find(p => p.id === item.pharmacyId)?.name
    }));
    
    res.json({ success: true, pharmacies: available });
});

// API 4: Get batches
app.get('/api/batches/:pharmacyId', (req, res) => {
    const pharmacyBatches = inventory.filter(
        item => item.pharmacyId == req.params.pharmacyId
    );
    res.json({ success: true, batches: pharmacyBatches });
});

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: "Backend is working!" });
});

const PORT = 5001;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ VitalScripts backend running on port ${PORT}`);
});