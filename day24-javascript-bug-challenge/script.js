// Challenge 1 – Variables & Data Types
// Question: Why is the output not behaving as expected?
let price = "100";
let quantity = 2;

let total = price * quantity;
console.log(total);
// expected result - 200
// SOLUTION: Changing the arithmetic operator

// Challenge 2 – Operators & Conditionals
// Question: Why does this condition allow an invalid age?
let age = 15;

if (age >= 18) {
  console.log("Eligible");
} else {
  console.log("Not eligible");
}
// SOLUTION: Assignment vs comparison operators

// Challenge 3 – Functions
// Question: Why is the result showing undefined?
function calculateTotal(a, b) {
  let total = a + b;
  return total;
}

let result = calculateTotal(10, 20);

console.log(result);
// SOLUTION: Return statements and function execution.

// Challenge 4 – Scope in JavaScript
// Question: Identify the scope-related problem.
function greet() {
  let message = "Hello Learners";
  console.log(message);
}

greet();
// SOLUTION: Function scope and block scope.

// Challenge 5 – Loops
// Question: Why does this loop never stop?
for (let i = 1; i <= 5; i++) {
  console.log(i);
}

// -6 -5 -4 -3 -2 -1 0 1 2 3 4 5
// SOLUTION: Loop initialization, condition and increment.

// Challenge 6 – Arrays
// Question: Why is the last element missing?
let fruits = ["Apple", "Mango", "Orange"];

for (let i = 0; i < fruits.length; i++) {
  console.log(fruits[i]);
}
// SOLUTION: Array indexing and loop boundaries.

// Challenge 7 – Objects
// Question: Why are we getting undefined?

const student = {
  name: "Arun",
  age: 22,
  course: "MERN",
};

console.log(student.name);
// SOLUTION: Object properties and case sensitivity.

// Challenge 8 – Shallow Copying
// Question: Why does modifying the copied object also modify the original?

const user1 = {
  name: "Arun",
  address: {
    city: "Coimbatore",
  },
};

// const user2 = { ...user1 };
const user2 = structuredClone(user1);

user2.address.city = "Chennai";

console.log(user1.address.city);
// SOLUTION: Deep copy (structuredClone())

// Challenge 9 – Function Types
// Question: Why is this function throwing an error?
let greeting = () => {
  console.log("Hello");
};

greeting();

greeting = () => {
  console.log("Welcome");
};

greeting();
// SOLUTION: Arrow functions and let vs const

// Challenge 10 – DOM Manipulation
// Question: Why is the heading not updating?
const heading = document.getElementById("title");

heading.innerHTML = "Welcome Learners";
// SOLUTION: DOM element selection.

// Challenge 11 – DOM Events
// Question: Why is the function executing immediately instead of waiting for a click?
function showMessage() {
  console.log("Button Clicked");
}

document.getElementById("btn").addEventListener("click", showMessage);
// SOLUTION: Event listeners and callback functions.

// Challenge 12 - Async/Await
// Question: Why are we getting a Promise instead of the actual data?
async function getUser() {
    return "Arun";
}

async function displayUser(){
    const user = await getUser();
    console.log(user);
}

displayUser();
// SOLUTION: Async functions and await.

// Challenge 13 – Local Storage
// Question: Why is the stored object showing as [object Object]?

const user = {
    name: "Arun",
    age: 22
};

localStorage.setItem("user", JSON.stringify(user));

const storedUser = JSON.parse(localStorage.getItem("user"));

console.log(storedUser.name);