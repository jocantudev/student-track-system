# Student CRUD API

This project is a simple Express.js application that provides a CRUD (Create, Read, Update, Delete) API for managing student records. 

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Docker](#docker)
- [API Endpoints](#api-endpoints)
- [Contributing](#contributing)
- [License](#license)

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/student-crud-api.git
   ```
2. Navigate to the project directory:
   ```
   cd student-crud-api
   ```
3. Install the dependencies:
   ```
   npm install
   ```
4. Create a `.env` file based on the `.env.example` file and configure your environment variables.

## Usage

To start the server, run:
```
npm start
```
The server will start on the specified port (default is 3000).

## Docker

Run the API in a Docker container:

1. Build the image:
   ```
   docker build -t student-crud-api .
   ```

2. Start a container:
   ```
   docker run --rm -p 3000:3000 -e MONGODB_URI=mongodb://host.docker.internal:27017/studentdb student-crud-api
   ```

3. Verify the API is running:
   ```
   curl http://localhost:3000/api/students/students
   ```

Notes:
- The API listens on port `3000` inside the container.
- Update `MONGODB_URI` to match your MongoDB instance.
- On Linux, `host.docker.internal` may not be available by default. Use your host IP or Docker network setup.

## API Endpoints

### Students

- **GET /api/students**: Retrieve all students
- **GET /api/students/:id**: Retrieve a student by ID
- **POST /api/students**: Create a new student
- **PUT /api/students/:id**: Update a student by ID
- **DELETE /api/students/:id**: Delete a student by ID

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

This project is licensed under the MIT License.