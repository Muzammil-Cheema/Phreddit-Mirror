[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/2tEDYwzN)
# Term Project

Phreddit – A Reddit-Style Community Forum
Spring 2025 – CSE 316 Final Project
Team: Bomb Squad

This project is a full-stack web application inspired by Reddit. Users can register or browse as guests, create and join communities, create posts, comment on posts with nested threads, and vote on both posts and comments. The application is built with a React frontend and an Express + MongoDB backend.

## Instructions to setup and run project
Instructions to set up and run the project:

The application is composed of two parts — the server and the client. Follow the instructions below to install dependencies and run each part locally.

Prerequisites:

Node.js (version 16 or higher)

npm (version 8 or higher)

MongoDB running locally at mongodb://127.0.0.1:27017

Steps:

Clone the repository:
Navigate to your terminal and run the following:

bash
Copy code
git clone <your-repo-url>
cd project-s25-bomb-squad-the-end
Install dependencies for the server:

bash
Copy code
cd server
npm install
Install dependencies for the client:

bash
Copy code
cd ../client
npm install
Create a .env file inside the server directory with the following contents:

ini
Copy code
MONGODB_URI=mongodb://127.0.0.1:27017/phreddit
JWT_SECRET=your-strong-jwt-secret
PORT=8000
Start the server:
From the server directory, run:

sql
Copy code
npm start
This starts the Express backend at http://localhost:8000.

Start the client:
From the client directory, run:

sql
Copy code
npm start
This opens the React frontend in your browser at http://localhost:3000.

Running Unit Tests:

Ensure the server is running before running the tests.

From the root project directory, run:

bash
Copy code
npm test
This runs the following three required unit tests:

mongoDB.test.js – verifies that deleting a post also deletes all associated comments

express.test.js – checks that the Express server is responding on port 8000

react.test.js – ensures the Create Post button is disabled for guests and enabled for registered users

## Project Features:

Communities:

Users can create, edit, and delete communities.

Deleting a community will also delete all its posts and associated comments.

Communities are listed in a sidebar and link to their respective pages.

Posts:

Users can create, edit, and delete posts within communities.

View count increments when a post is viewed.

Posts can be upvoted and downvoted (simple voteCount increment/decrement in this version).

Comments:

Supports threaded/nested commenting.

Users can reply to posts or comments.

Upvoting and downvoting is also supported for comments.

User Profiles:

Guests have limited access (cannot vote or create content).

Registered users can log in with email and password.

Profiles show display name, email, registration date, and reputation.

Profile view includes tabbed navigation for user’s communities, posts, and comments.

Navigation:

Includes a banner with a search box and profile button.

A sidebar lists all communities and a “Create Community” option.

Search results and post filtering/sorting are available.

Testing:

Unit tests were written using Jest and React Testing Library.

MongoDB test confirms cascade deletion behavior.

Express test verifies server responsiveness.

React test checks for dynamic UI changes based on user state.

Project Directory Overview:

server/: Express server code, MongoDB models, API routes, unit tests

client/: React frontend components, user interface, styling, and test files

client/src/: All main frontend logic and components

.env: Configuration file storing environment variables


## Team Member 1 Contribution
<Team Member 1 Name>
SAMIULLAH MIAN  
All Three UML Diagrams, 
Jest Testing, 
UseCases 6 - 17
Profile Page, 
Schemas, Routes, Styling, 
ReadMe

## Team Member 2 Contribution
<Team Member 2 Name>
MUZAMMIL CHEEMA: 
Profile Page;
Document Deletion;
Schema rewrite for communities, posts, and comments;
Post reworking for creating/updating documents;
Implemented userContext and related routes;
Registration, Login.
