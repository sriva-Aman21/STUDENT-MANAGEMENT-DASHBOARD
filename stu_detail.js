document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');
    const recordsBody = document.getElementById('studentRecordsBody');
    const addRecordBtn = document.getElementById('addRecordBtn');
    
    // State Variable to manage Editing: -1 means 'Add New' mode
    let editingIndex = -1; 
    
    // Initialize students array from localStorage
    let students = JSON.parse(localStorage.getItem('students')) || [];

    // Utility Function to Save Data to LocalStorage
    function saveStudents() {
        localStorage.setItem('students', JSON.stringify(students));
    }

    // Function to render all student records into the table
    function displayRecords() {
        recordsBody.innerHTML = ''; // Clear existing records

        if (students.length === 0) {
            recordsBody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #888;">No student records found.</td></tr>';
            return;
        }

        students.forEach((student, index) => {
            const row = recordsBody.insertRow();
            
            // Insert data cells (Order MUST match HTML table headers)
            row.insertCell(0).textContent = student.id;
            row.insertCell(1).textContent = student.rollNumber; // NEW: Roll Number
            row.insertCell(2).textContent = student.name;
            row.insertCell(3).textContent = student.age;
            row.insertCell(4).textContent = student.email;
            row.insertCell(5).textContent = student.course;
            row.insertCell(6).textContent = student.branch;    // NEW: Branch
            row.insertCell(7).textContent = student.gender;
            
            // Insert Actions cell
            const actionsCell = row.insertCell(8);
            actionsCell.innerHTML = `
                <button class="edit-btn" data-index="${index}">Edit</button>
                <button class="delete-btn" data-index="${index}">Delete</button>
            `;
        });
        
        // Add event listeners to the new buttons
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', handleDelete);
        });
        
        document.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', handleEdit);
        });
    }

    // Function to handle Edit button click
    function handleEdit(event) {
        const indexToEdit = event.target.getAttribute('data-index');
        const studentToEdit = students[indexToEdit];
        
        // 1. Set the global state to indicate we are editing
        editingIndex = parseInt(indexToEdit);
        
        // 2. Populate the form with the student's current data
        loadStudentToForm(studentToEdit);
        
        // 3. Change button text and color for "Update"
        addRecordBtn.textContent = 'Update Student Record';
        addRecordBtn.style.backgroundColor = '#ffc107'; 
        
        // Student ID is editable (as per your request)
        
        window.scrollTo(0, 0); 
    }

    // Function to load student data into the form fields
    function loadStudentToForm(student) {
        document.getElementById('studentID').value = student.id;
        document.getElementById('rollNumber').value = student.rollNumber; // NEW
        document.getElementById('name').value = student.name;
        document.getElementById('age').value = student.age;
        document.getElementById('email').value = student.email;
        document.getElementById('course').value = student.course;
        document.getElementById('branch').value = student.branch;       // NEW
        
        // Handle Gender radio buttons
        if (student.gender === 'Male') {
            document.getElementById('male').checked = true;
        } else if (student.gender === 'Female') {
            document.getElementById('female').checked = true;
        }
    }


    // Function to handle form submission (Add or Update)
    form.addEventListener('submit', function(event) {
        event.preventDefault(); 

        // 1. Get Values
        const studentID = document.getElementById('studentID').value.trim();
        const rollNumber = document.getElementById('rollNumber').value.trim(); // NEW
        const name = document.getElementById('name').value.trim();
        const age = document.getElementById('age').value.trim();
        const email = document.getElementById('email').value.trim();
        const course = document.getElementById('course').value;
        const branch = document.getElementById('branch').value;           // NEW
        const gender = document.querySelector('input[name="gender"]:checked');
        
        if (!gender) {
            alert('Please select a gender.');
            return;
        }

        const studentData = {
            id: studentID,
            rollNumber: rollNumber, // NEW
            name: name,
            age: age,
            email: email,
            course: course,
            branch: branch,         // NEW
            gender: gender.value
        };


        if (editingIndex !== -1) {
            // ** 2. UPDATE EXISTING RECORD **
            
            // Check if the NEW ID or NEW Roll Number is used by a *different* student
            const isDuplicateID = students.some((s, i) => s.id === studentID && i !== editingIndex);
            const isDuplicateRoll = students.some((s, i) => s.rollNumber === rollNumber && i !== editingIndex); // NEW CHECK
            
            if (isDuplicateID) {
                alert('Error: The new Student ID is already used by another student!');
                return; 
            }
            if (isDuplicateRoll) {
                alert('Error: The new University Roll Number is already used by another student!');
                return; 
            }

            // Update the student object at the stored index
            students[editingIndex] = studentData;
            saveStudents();
            
            alert(`Student ${name} updated successfully!`);

            // Reset the form state back to 'Add New'
            resetFormState();

        } else {
            // ** 2. ADD NEW RECORD **
            
            // Check for unique ID and Roll Number when adding a new student
            if (students.some(s => s.id === studentID)) {
                alert('Error: Student ID must be unique!');
                return;
            }
            if (students.some(s => s.rollNumber === rollNumber)) { // NEW CHECK
                alert('Error: University Roll Number must be unique!');
                return;
            }

            students.push(studentData);
            saveStudents();
            
            alert(`Student ${name} added successfully!`);
        }
        
        // 3. Update Display and Clear Form
        displayRecords(); 
        form.reset();
    });
    
    // Function to reset the form state after an update
    function resetFormState() {
        editingIndex = -1; // Back to 'Add New' mode
        addRecordBtn.textContent = 'Add Student Record';
        addRecordBtn.style.backgroundColor = '#28a745'; // Green for Add
    }


    // Function to handle the delete operation
    function handleDelete(event) {
        const indexToDelete = event.target.getAttribute('data-index');
        const studentName = students[indexToDelete].name;
        
        if (confirm(`Are you sure you want to delete the record for ${studentName}?`)) {
            students.splice(indexToDelete, 1);
            saveStudents(); 
            displayRecords();
            
            // If the deleted record was the one being edited, reset the form state
            if (parseInt(indexToDelete) === editingIndex) {
                 resetFormState();
                 form.reset();
            }
        }
    }

    // Load initial records when the page loads
    displayRecords();
});