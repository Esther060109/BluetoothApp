function connectBluetooth() {
  navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ['6e400001-b5a3-f393-e0a9-e50e24dcca9e'] // Nordic UART Service
  })
  .then(device => {
    console.log('Device found:', device.name);
    // Add device to dropdown
    const dropdown = document.getElementById('pairedDevices');
    dropdown.innerHTML = `<option>${device.name}</option>`;
    // Connect to the device's GATT server
    return device.gatt.connect();
  })
  .then(async server => {
    console.log('Connected to GATT server:', server);
    // Optionally update UI to show connection status
    const dropdown = document.getElementById('pairedDevices');
    if (dropdown.options.length > 0) {
      dropdown.options[0].text += ' (Connected)';
    }

    // Get Nordic UART Service
    const service = await server.getPrimaryService('6e400001-b5a3-f393-e0a9-e50e24dcca9e');
    // Get RX Characteristic (UUID: 6e400003-b5a3-f393-e0a9-e50e24dcca9e)
    const rxCharacteristic = await service.getCharacteristic('6e400003-b5a3-f393-e0a9-e50e24dcca9e');

    // Listen for notifications
    await rxCharacteristic.startNotifications();
    rxCharacteristic.addEventListener('characteristicvaluechanged', event => {
      const value = event.target.value;
      // Convert value to string
      let data = '';
      for (let i = 0; i < value.byteLength; i++) {
        data += String.fromCharCode(value.getUint8(i));
      }


  const dataBox = document.getElementById('deviceData');
  const statusBox = document.getElementById('statusData');
  let parsedCounter = parseInt(data.trim());
  if (!isNaN(parsedCounter)) {
    dataBox.value = parsedCounter;
    // Clear status box if last message was a status
    // statusBox.value = '';
    if (parsedCounter > 10) {
      triggerEmergencyContact();
    }
  } else {
    // Show status messages (like HELP!!)
    statusBox.value = data.trim();
  }

        // Check if data is a counter and trigger emergency contact
        let counter = parseInt(data.trim());
        if (!isNaN(counter) && counter > 10) {
          triggerEmergencyContact();
        }
    });
  })
  .catch(error => {
    console.error('Bluetooth scan failed:', error);
  });
}

// Save phone number
function savePhoneNumber() {
  const phoneInput = document.getElementById('emergencyPhone');
  const phoneStatus = document.getElementById('phoneStatus');
  const phoneNumber = phoneInput.value.trim();
  if (phoneNumber) {
    localStorage.setItem('emergencyPhone', phoneNumber);
    phoneStatus.textContent = 'Phone number saved!';
    phoneStatus.style.color = 'green';
  } else {
    phoneStatus.textContent = 'Please enter a valid phone number.';
    phoneStatus.style.color = 'red';
  }
}

// Trigger emergency contact action
function triggerEmergencyContact() {
  const phoneNumber = localStorage.getItem('emergencyPhone');
  const message = 'Emergency! Counter > 10. Please help!';
  if (phoneNumber) {
    // Send POST request to local Python backend
    fetch('http://127.0.0.1:5000/send-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: phoneNumber,
        message: message
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.status === 'sent') {
        alert('Emergency SMS sent!');
      } else {
        alert('Failed to send SMS: ' + (data.error || 'Unknown error'));
      }
    })
    .catch(error => {
      alert('Error sending SMS: ' + error);
    });
  } else {
    alert('Emergency! Counter > 10. No phone number saved.');
  }
}

async function disconnectBluetooth() {
    const dropdown = document.getElementById('pairedDevices');
    if (dropdown.options.length > 0) {
        const deviceName = dropdown.options[0].text;
        console.log('Disconnecting from device:', deviceName);
        // Implement disconnection logic here
    }
}
