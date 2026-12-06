const deviceForm = document.querySelector("#deviceForm");
const deviceName = document.querySelector("#deviceName");
const deviceType = document.querySelector("#deviceType");
const ipAddress = document.querySelector("#ipAddress");
const deviceLocation = document.querySelector("#deviceLocation");
const deviceStatus = document.querySelector("#deviceStatus");
const deviceNote = document.querySelector("#deviceNote");
const formMessage = document.querySelector("#formMessage");
const cancelEditButton = document.querySelector("#cancelEdit");
const searchDevices = document.querySelector("#searchDevices");
const filterByType = document.querySelector("#filterByType");
const filterByStatus = document.querySelector("#filterByStatus");
const devicesTableBody = document.querySelector("#devicesTableBody");
const activeCount = document.querySelector("#activeCount");
const maintenanceCount = document.querySelector("#maintenanceCount");
const offlineCount = document.querySelector("#offlineCount");
const emptyState = document.querySelector("#emptyState");
const submitButton = deviceForm.querySelector(`button[type="submit"]`);
let editingDeviceId = null;

let devices = loadDevices();

function renderDevices(deviceList = devices){
    devicesTableBody.innerHTML = "";
    emptyState.hidden = deviceList.length > 0;
    deviceList.forEach(function(device){
        const row = document.createElement("tr");
        const nameCell = document.createElement("td");
              nameCell.textContent = device.name;
              row.appendChild(nameCell);
        const typeCell = document.createElement("td");
              typeCell.textContent = device.type;
              row.appendChild(typeCell);
        const ipCell = document.createElement("td");
              ipCell.textContent = device.ipAddress;
              row.appendChild(ipCell);
        const locationCell = document.createElement("td");
              locationCell.textContent = device.location;
              row.appendChild(locationCell);
        const statusCell = document.createElement("td");
              statusCell.textContent = device.status;
              row.appendChild(statusCell);
        const notesCell = document.createElement("td");
              notesCell.textContent = device.note;
              row.appendChild(notesCell);
        const actionsCell = document.createElement("td");
        const editButton = document.createElement("button");
              editButton.classList.add("edit-btn")
              editButton.textContent = "Edit";
        editButton.addEventListener("click", function(){
              startEdit(device.id);
        });
              actionsCell.appendChild(editButton);
        const deleteButton = document.createElement("button");
              deleteButton.classList.add("delete-btn")
              deleteButton.textContent = "Delete";
        
        deleteButton.addEventListener("click", function(){
              deleteDevice(device.id)
        })
              actionsCell.appendChild(deleteButton);
        const statusButton = document.createElement("button");
              statusButton.classList.add("status-btn")
              statusButton.textContent = "Cahnge Status";
              actionsCell.appendChild(statusButton);
        statusButton.addEventListener("click", function(){
                changeDeviceStatus(device.id);
              })

              row.appendChild(actionsCell);
              devicesTableBody.appendChild(row);
    });
}

renderDevices();

function deleteDevice(deviceId){
    devices = devices.filter(function(device){
        return device.id !== deviceId;
    });
    saveDevices();
    renderDevices();
    updateStatistics();
}

function startEdit(deviceId){
    const device = devices.find(function(device){
        return device.id === deviceId;
    });

    editingDeviceId = device.id;

    deviceName.value = device.name;
    deviceType.value = device.type;
    ipAddress.value = device.ipAddress;
    deviceLocation.value = device.location;
    deviceStatus.value = device.status;
    deviceNote.value = device.note;

    submitButton.textContent = "Update Device";
    cancelEditButton.hidden = false;
}

function cancelEdit() {
    editingDeviceId = null;
    submitButton.textContent = "Add Device";
    cancelEditButton.hidden = true;
    deviceForm.reset();
}

cancelEditButton.addEventListener("click", cancelEdit);

deviceForm.addEventListener("submit", function(event){
    event.preventDefault();

    if (editingDeviceId === null){
        addDevice();}
    else {updateDevice();}
})

            //    valididations

// deviceType.addEventListener("invalid", function(){
//     deviceType.setCustomValidity("Device type required");
// });
// deviceType.addEventListener("change", function(){
//     deviceType.setCustomValidity("");
// });

// deviceName.addEventListener("invalid", function(){
//     deviceName.setCustomValidity("Device name required");
// });
// deviceName.addEventListener("input", function(){
//     deviceName.setCustomValidity("");
// });


// ipAddress.addEventListener("invalid", function() {
//     ipAddress.setCustomValidity("Please enter a valid IP address");
// });

// ipAddress.addEventListener("input", function(){
//     ipAddress.setCustomValidity("");
// });

// deviceLocation.addEventListener("invalid", function() {
//     deviceLocation.setCustomValidity("Device location required");
// });

// deviceLocation.addEventListener("input", function() {
//     deviceLocation.setCustomValidity("");
// });


function updateDevice(){
if (!validateDeviceForm()){
    return
}

    const device = devices.find(function(device){
        return device.id === editingDeviceId;
    })
    device.name = deviceName.value;
    device.type = deviceType.value;
    device.ipAddress = ipAddress.value;
    device.location = deviceLocation.value;
    device.status = deviceStatus.value;
    device.note = deviceNote.value;
    saveDevices();
renderDevices();
updateStatistics();
cancelEdit();
formMessage.textContent = "Device updated successfully.";
};

function addDevice(){
if (!validateDeviceForm()){
    return
}
const newDevice = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    name: deviceName.value,
    type: deviceType.value,
    ipAddress: ipAddress.value,
    location: deviceLocation.value,
    status: deviceStatus.value,
    note: deviceNote.value
};
    
devices.push(newDevice);
saveDevices();
renderDevices();
updateStatistics();
deviceForm.reset();
formMessage.textContent = "Device added successfully.";
}

function changeDeviceStatus(deviceId){
const device = devices.find(function(device){
    return device.id === deviceId;
});
    if (device.status === "active") {device.status = "maintenance"}  
    else if (device.status === "maintenance") {device.status = "offline"}
    else {device.status = "active"}
saveDevices();
renderDevices();
updateStatistics();
}

function updateStatistics() {
    const activeDevices = devices.filter(function(device){
    return device.status === "active";
    });
    activeCount.textContent = activeDevices.length;

    const maintenanceDevices = devices.filter(function(device) {
    return device.status === "maintenance";
});
    maintenanceCount.textContent = maintenanceDevices.length;

    const offlineDevices = devices.filter(function(device) {
    return device.status === "offline";
});
    offlineCount.textContent = offlineDevices.length;
}

function handleDeviceSearch() {
    const searchTerm = searchDevices.value.toLowerCase().trim();
    const selectedType = filterByType.value;
    const selectedStatus = filterByStatus.value;
    const filteredDevices = devices.filter(function(device){
        const matchesSearch = (device.name.toLowerCase().includes(searchTerm) || device.ipAddress.toLowerCase().includes(searchTerm))
        const matchesType = selectedType === "all" || device.type === selectedType;
        const matchesStatus = selectedStatus === "all" || device.status === selectedStatus;

        return matchesStatus && matchesType && matchesSearch

    });
    return filteredDevices;
}
searchDevices.addEventListener("input", function(){
    renderDevices(handleDeviceSearch())
});
filterByType.addEventListener("change", function(){
    renderDevices(handleDeviceSearch());
});
filterByStatus.addEventListener("change", function(){
    renderDevices(handleDeviceSearch());
});

deviceName.addEventListener("input", function() {
    formMessage.textContent = "";
});

deviceLocation.addEventListener("input", function() {
    formMessage.textContent = "";
});

function validateDeviceForm() {
    if (deviceName.value.trim() === "") {
        formMessage.textContent = "Please enter device name";
        return false;
    }

    if (deviceLocation.value.trim() === "") {
        formMessage.textContent = "Please enter device location";
        return false;
    }
    if (!ipAddress.checkValidity()){
        formMessage.textContent = "Please enter a valid IP address";
        return false;
    }
    const existingDevice = devices.find(function(device){
        return device.ipAddress === ipAddress.value;
    });
    if (existingDevice !== undefined && existingDevice.id !== editingDeviceId){
        formMessage.textContent = "This IP address is already in use";
        return false;}

    return true;
}

function saveDevices(){
     
        localStorage.setItem("networkDevices", JSON.stringify(devices))
    
    }

    function loadDevices(){
        const savedDevices = localStorage.getItem("networkDevices")
    
                if (savedDevices === null) {
                    return [];}
                else{
                return  JSON.parse(savedDevices)}
            }
renderDevices();
updateStatistics();











            