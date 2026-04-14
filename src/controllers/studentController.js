const Student = require('../models/studentModel');
const Note = require('../models/noteModel');
const { parseCSV, validateCourseNoteEntry } = require('../utils/validators');

class StudentController {
    // Optionally accepts a model for easier testing/mocking.
    constructor(studentModel) {
        this.studentModel = studentModel || Student;

        this.createStudent = this.createStudent.bind(this);
        this.getAllStudents = this.getAllStudents.bind(this);
        this.getStudentById = this.getStudentById.bind(this);
        this.updateStudent = this.updateStudent.bind(this);
        this.deleteStudent = this.deleteStudent.bind(this);
        this.createStudentNote = this.createStudentNote.bind(this);
        this.importStudentsFromCSV = this.importStudentsFromCSV.bind(this);
        this.processCourseNotes = this.processCourseNotes.bind(this);
    }

    // Create a new student document.
    async createStudent(req, res) {
        try {
            const student = await this.studentModel.create(req.body);
            res.status(201).json(student);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Return all students.
    async getAllStudents(req, res) {
        try {
            const students = await this.studentModel.find();
            res.status(200).json(students);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Return a single student by MongoDB id.
    async getStudentById(req, res) {
        try {
            const student = await this.studentModel.findById(req.params.id);
            if (!student) {
                return res.status(404).json({ message: 'Student not found' });
            }
            res.status(200).json(student);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Update a student by MongoDB id.
    async updateStudent(req, res) {
        try {
            const student = await this.studentModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
            if (!student) {
                return res.status(404).json({ message: 'Student not found' });
            }
            res.status(200).json(student);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Delete a student by MongoDB id.
    async deleteStudent(req, res) {
        try {
            const student = await this.studentModel.findByIdAndDelete(req.params.id);
            if (!student) {
                return res.status(404).json({ message: 'Student not found' });
            }
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Add an integer note for a specific student.
    async createStudentNote(req, res) {
        try {
            const { note } = req.body;

            if (!Number.isInteger(note)) {
                return res.status(400).json({ message: 'Note must be an integer value.' });
            }

            const createdNote = await Note.create({
                studentId: req.params.id,
                note,
            });

            res.status(201).json(createdNote);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Parse and validate a CSV file, then import valid rows as students.
    async importStudentsFromCSV(req, res) {
        try {
            const { filePath } = req.body;

            if (!filePath) {
                return res.status(400).json({ message: 'filePath is required in the request body.' });
            }

            const { data, errors } = parseCSV(filePath);

            if (data.length === 0) {
                return res.status(400).json({ message: 'No valid rows found in CSV.', errors });
            }

            const results = await Promise.allSettled(
                data.map(row =>
                    this.studentModel.create({
                        studentId: row.studentId,
                        name: row.studentName,
                        note: row.studentNote,
                    })
                )
            );

            const created = results
                .filter(r => r.status === 'fulfilled')
                .map(r => r.value);

            const failed = results
                .filter(r => r.status === 'rejected')
                .map(r => r.reason.message);

            res.status(207).json({
                imported: created.length,
                failed: failed.length,
                errors: [...errors, ...failed],
                data: created,
            });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Validate course-note entries and return summary messages per student.
    processCourseNotes(req, res) {
        try {
            const entries = req.body;

            if (!Array.isArray(entries) || entries.length === 0) {
                return res.status(400).json({ message: 'Request body must be a non-empty array of course note entries.' });
            }

            const validEntries = [];
            const errors = [];

            entries.forEach((entry, index) => {
                const { isValid, errors: entryErrors } = validateCourseNoteEntry(entry, index + 1);
                if (isValid) {
                    validEntries.push(entry);
                } else {
                    errors.push(...entryErrors);
                }
            });

            if (validEntries.length === 0) {
                return res.status(400).json({ message: 'No valid entries found.', errors });
            }

            // Group notes by studentId to compute per-student course count and average.
            const grouped = validEntries.reduce((acc, e) => {
                if (!acc[e.studentId]) acc[e.studentId] = [];
                acc[e.studentId].push(e.courseNote);
                return acc;
            }, {});

            const messages = Object.entries(grouped).map(([studentId, notes]) => {
                const avg = parseFloat((notes.reduce((sum, n) => sum + n, 0) / notes.length).toFixed(2));
                return `The student ${studentId} has completed ${notes.length} course(s) and has an average note of: ${avg}.`;
            });

            res.status(200).json({ messages });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

module.exports = StudentController;