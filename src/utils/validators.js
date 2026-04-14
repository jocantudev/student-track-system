/**
 * Parses a CSV file and returns an array of JSON objects.
 * The first row is treated as the header (keys).
 * @param {string} filePath - Absolute or relative path to the CSV file.
 * @returns {{ data: object[], errors: string[] }}
 */
const fs = require('fs');
const path = require('path');

const REQUIRED_CSV_FIELDS = ['studentId', 'studentName', 'studentNote'];

function parseCSV(filePath) {
    const resolvedPath = path.resolve(filePath);
    const raw = fs.readFileSync(resolvedPath, 'utf8');

    const lines = raw.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length === 0) {
        return { data: [], errors: ['CSV file is empty.'] };
    }

    const headers = lines[0].split(',').map(h => h.trim());

    const missingHeaders = REQUIRED_CSV_FIELDS.filter(f => !headers.includes(f));
    if (missingHeaders.length > 0) {
        return { data: [], errors: [`CSV is missing required column(s): ${missingHeaders.join(', ')}.`] };
    }

    const errors = [];
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());

        if (values.length !== headers.length) {
            errors.push(`Row ${i} has ${values.length} column(s), expected ${headers.length}. Skipping.`);
            continue;
        }

        const record = {};
        headers.forEach((header, index) => {
            record[header] = values[index];
        });

        const missingFields = REQUIRED_CSV_FIELDS.filter(f => !record[f] || record[f] === '');
        if (missingFields.length > 0) {
            errors.push(`Row ${i} is missing required field(s): ${missingFields.join(', ')}. Skipping.`);
            continue;
        }

        data.push(record);
    }

    return { data, errors };
}

/**
 * Validates a course note entry object.
 * Requires studentId, courseId, and courseNote to be present integers.
 * @param {object} entry
 * @param {number} index - Row index for error reporting.
 * @returns {{ isValid: boolean, errors: string[] }}
 */
function validateCourseNoteEntry(entry, index) {
    const errors = [];
    const REQUIRED_INT_FIELDS = ['studentId', 'courseId', 'courseNote'];

    for (const field of REQUIRED_INT_FIELDS) {
        if (entry[field] === undefined || entry[field] === null) {
            errors.push(`Entry ${index}: '${field}' is required.`);
        } else if (!Number.isInteger(entry[field])) {
            errors.push(`Entry ${index}: '${field}' must be an integer, got ${typeof entry[field]}.`);
        }
    }

    return { isValid: errors.length === 0, errors };
}

module.exports = {
    parseCSV,
    validateCourseNoteEntry,
    validateStudentData: (data) => {
        const errors = {};
        
        if (!data.name || typeof data.name !== 'string') {
            errors.name = 'Name is required and must be a string.';
        }
        
        if (!data.age || typeof data.age !== 'number' || data.age <= 0) {
            errors.age = 'Age is required and must be a positive number.';
        }
        
        if (!data.email || !/\S+@\S+\.\S+/.test(data.email)) {
            errors.email = 'A valid email is required.';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
};