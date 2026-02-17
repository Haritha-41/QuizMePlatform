// js/seedQuestions.js
export const SEED_QUESTIONS = [
  {difficulty:"easy",question:"What does DOM stand for?",options:["Document Object Model","Data Object Method","Digital Output Mode","Document Order Map"],answer_index:0,explanation:"DOM = Document Object Model. It represents HTML as a tree you can manipulate with JS."},
  {difficulty:"easy",question:"Which method selects an element by ID?",options:["querySelectorAll()","getElementById()","getElementsByClassName()","selectById()"],answer_index:1,explanation:"getElementById() returns the element with the given id."},
  {difficulty:"medium",question:"What is localStorage used for?",options:["Server database","Temporary RAM storage","Persistent key-value storage in browser","Encrypting passwords"],answer_index:2,explanation:"localStorage stores key-value pairs in the browser and persists after refresh."},
  {difficulty:"hard",question:"Which is TRUE about event bubbling?",options:["Events go from parent to child only","Events go from child to parent","Events never propagate","Events only work on buttons"],answer_index:1,explanation:"In bubbling, the event starts at the target element and then bubbles up to ancestors."}
];
