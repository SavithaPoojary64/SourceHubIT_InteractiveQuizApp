// --- Simple, robust quiz app with accessibility & keyboard basics ---

// DOM refs
const startBtn = document.getElementById('start-btn');
const numQuestionsSelect = document.getElementById('num-questions');
const startScreen = document.getElementById('start-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
const questionText = document.getElementById('question-text');
const answersDiv = document.getElementById('answers');
const nextBtn = document.getElementById('next-btn');
const quitBtn = document.getElementById('quit-btn');
const restartBtn = document.getElementById('restart-btn');
const copyBtn = document.getElementById('copy-btn');
const currentSpan = document.getElementById('current');
const totalSpan = document.getElementById('total');
const progressBar = document.querySelector('.progress');
const resultText = document.getElementById('result-text');

// state
let questions = [];          // will hold selected & shuffled questions
let currentIndex = 0;
let score = 0;

// --- SAMPLE QUESTIONS (edit/add as you like) ---
const ALL_QUESTIONS = [
  {
    question: "Which language is used for styling web pages?",
    answers: [
      {text:"HTML", correct:false},
      {text:"CSS", correct:true},
      {text:"Python", correct:false},
      {text:"C++", correct:false}
    ]
  },
  {
    question:"Which tag is used to include JavaScript?",
    answers:[
      {text:"<script>", correct:true},
      {text:"<js>", correct:false},
      {text:"<javascript>", correct:false},
      {text:"<link>", correct:false}
    ]
  },
  {
    question:"Which HTML element is used for the largest heading?",
    answers:[
      {text:"<h1>", correct:true},
      {text:"<heading>", correct:false},
      {text:"<head>", correct:false},
      {text:"<h6>", correct:false}
    ]
  },
  {
    question:"Which property is used to change the background color in CSS?",
    answers:[
      {text:"color", correct:false},
      {text:"background-color", correct:true},
      {text:"bgcolor", correct:false},
      {text:"backgroundImage", correct:false}
    ]
  },
  {
    question:"Which company developed the React library?",
    answers:[
      {text:"Google", correct:false},
      {text:"Facebook (Meta)", correct:true},
      {text:"Microsoft", correct:false},
      {text:"Apple", correct:false}
    ]
  },
  {
    question:"Which HTML attribute is used to define inline styles?",
    answers:[
      {text:"class", correct:false},
      {text:"style", correct:true},
      {text:"font", correct:false},
      {text:"styles", correct:false}
    ]
  },
  {
    question:"What does CSS stand for?",
    answers:[
      {text:"Cascading Style Sheets", correct:true},
      {text:"Computer Style Sheets", correct:false},
      {text:"Creative Style System", correct:false},
      {text:"Colorful Style Sheets", correct:false}
    ]
  },
  {
    question:"Which built-in method combines two or more arrays?",
    answers:[
      {text:"append()", correct:false},
      {text:"concat()", correct:true},
      {text:"attach()", correct:false},
      {text:"combine()", correct:false}
    ]
  }
];

// --- utilities ---
function shuffleArray(arr){
  // Fisher-Yates
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz(){
  const numQ = parseInt(numQuestionsSelect.value, 10);
  const shuffled = shuffleArray(ALL_QUESTIONS);
  questions = shuffled.slice(0, Math.min(numQ, shuffled.length));
  currentIndex = 0;
  score = 0;

  totalSpan.textContent = questions.length;
  startScreen.classList.add('hide');
  resultScreen.classList.add('hide');
  questionScreen.classList.remove('hide');

  updateProgress();
  showQuestion();
}

function showQuestion(){
  resetState();
  const q = questions[currentIndex];
  questionText.textContent = q.question;
  currentSpan.textContent = currentIndex + 1;
  totalSpan.textContent = questions.length;

  q.answers.forEach((ans, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.type = 'button';
    btn.setAttribute('role','listitem');
    btn.textContent = ans.text;
    // store correctness as string 'true'/'false'
    btn.dataset.correct = ans.correct ? 'true' : 'false';
    btn.addEventListener('click', selectAnswer);
    btn.addEventListener('keydown', answerKeyHandler);
    answersDiv.appendChild(btn);
  });

  // focus first answer for accessibility
  const first = answersDiv.querySelector('button');
  if(first) first.focus();
  updateProgress();
  nextBtn.classList.add('hide');
}

function resetState(){
  nextBtn.classList.add('hide');
  while(answersDiv.firstChild) answersDiv.removeChild(answersDiv.firstChild);
}

function selectAnswer(e){
  const selected = e.currentTarget;
  const correct = selected.dataset.correct === 'true';
  // mark chosen and show correct
  Array.from(answersDiv.children).forEach(btn => {
    btn.disabled = true;
    const isCorrect = btn.dataset.correct === 'true';
    if(isCorrect) btn.classList.add('correct');
  });

  if(correct){
    selected.classList.add('correct');
    score++;
  } else {
    selected.classList.add('wrong');
  }

  // if more questions => show Next else show results
  if(currentIndex < questions.length - 1){
    nextBtn.classList.remove('hide');
    nextBtn.focus();
  } else {
    // small delay to show user the correct answer
    setTimeout(showResult, 400);
  }
  updateProgress();
}

function answerKeyHandler(e){
  // support Enter / Space to activate answer (native for button) and arrow navigation
  const btns = Array.from(answersDiv.querySelectorAll('button'));
  const idx = btns.indexOf(e.currentTarget);
  if(e.key === 'ArrowDown' || e.key === 'ArrowRight'){
    e.preventDefault();
    const next = btns[(idx + 1) % btns.length];
    next.focus();
  } else if(e.key === 'ArrowUp' || e.key === 'ArrowLeft'){
    e.preventDefault();
    const prev = btns[(idx - 1 + btns.length) % btns.length];
    prev.focus();
  }
}

function updateProgress(){
  const percent = Math.round((currentIndex / Math.max(1, questions.length)) * 100);
  progressBar.setAttribute('aria-valuenow', percent);
  // update visual fill
  progressBar.style.setProperty('--p', `${percent}%`);
  // the visual fill uses pseudo element; set width directly:
  progressBar.querySelector('::after'); // no-op to avoid errors in some editors
  // direct DOM trick: set inline style on pseudo is not possible, so we set custom style via :root not required.
  // instead update inline style of the element for child fill
  const fillEl = progressBar.querySelector('.fill-marker');
  if(fillEl) fillEl.style.width = `${percent}%`;
  // fallback: update progress bar pseudo by toggling style attribute on progressBar and using ::after width via style
  progressBar.style.setProperty('background-image', `linear-gradient(90deg,var(--primary) ${percent}%, #e6eefc ${percent}%)`);
}

function showResult(){
  questionScreen.classList.add('hide');
  resultScreen.classList.remove('hide');
  resultText.textContent = `You scored ${score} out of ${questions.length}.`;
  resultText.setAttribute('aria-live', 'polite');
}

function handleNext(){
  currentIndex++;
  if(currentIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function quitQuiz(){
  // go back to start
  questionScreen.classList.add('hide');
  resultScreen.classList.add('hide');
  startScreen.classList.remove('hide');
}

function restartQuiz(){
  // simply show start screen so user can choose count or restart
  resultScreen.classList.add('hide');
  startScreen.classList.remove('hide');
}

function copyResults(){
  const text = `I scored ${score}/${questions.length} on Interactive Quiz App!`;
  if(navigator.clipboard){
    navigator.clipboard.writeText(text).then(()=> alert('Results copied to clipboard'));
  } else {
    alert(text);
  }
}

// --- event listeners ---
startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', handleNext);
quitBtn.addEventListener('click', quitQuiz);
restartBtn.addEventListener('click', restartQuiz);
copyBtn.addEventListener('click', copyResults);

// keyboard: allow pressing Enter on Next
document.addEventListener('keydown', (e) => {
  if(e.key === 'Enter' && !nextBtn.classList.contains('hide') && document.activeElement !== document.body){
    // only if next is visible and focus not on body
    nextBtn.click();
  }
});
