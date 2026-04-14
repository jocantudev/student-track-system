const express = require('express');
const StudentController = require('../controllers/studentController');

const router = express.Router();
const studentController = new StudentController();

// Define routes for student-related operations
router.post('/students', studentController.createStudent);
router.get('/students', studentController.getAllStudents);
router.get('/students/:id', studentController.getStudentById);
router.put('/students/:id', studentController.updateStudent);
router.delete('/students/:id', studentController.deleteStudent);
router.post('/students/:id/notes', studentController.createStudentNote);
router.post('/students/import/csv', studentController.importStudentsFromCSV);
router.post('/students/course-notes', studentController.processCourseNotes);

module.exports = router;