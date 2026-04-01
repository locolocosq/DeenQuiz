let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let currentCategory = "koran";

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const quizProgress = document.getElementById("quiz-progress");
const explanationBox = document.getElementById("explanation-box");
const explanationText = document.getElementById("explanation-text");
const btnNext = document.getElementById("btn-next");
const categoryTitle = document.getElementById("quiz-category-title");

const categoryMap = {
    koran: {
        file: "./koran.json",
        title: "Koran"
    },
    ehe: {
        file: "./ehe.json",
        title: "Ehe im Islam"
    }
};

async function loadQuestions() {
    try {
        const params = new URLSearchParams(window.location.search);
        currentCategory = params.get("cat") || "koran";

        const selectedCategory = categoryMap[currentCategory];

        if (!selectedCategory) {
            throw new Error("Ungültige Kategorie");
        }

        categoryTitle.textContent = selectedCategory.title;

        const response = await fetch(selectedCategory.file + "?v=" + Date.now());

        if (!response.ok) {
            throw new Error(`HTTP-Fehler: ${response.status}`);
        }

        questions = await response.json();

        if (!Array.isArray(questions) || questions.length === 0) {
            questionText.textContent = "Keine Fragen gefunden.";
            return;
        }

        shuffleArray(questions);

        console.log("Gemischte Fragen:", questions.map(q => q.frage));

        currentQuestionIndex = 0;
        showQuestion();
    } catch (error) {
        console.error("Fehler beim Laden der Fragen:", error);
        questionText.textContent = "Fehler beim Laden der Fragen.";
    }
}

function showQuestion() {
    const question = questions[currentQuestionIndex];

    questionText.textContent = question.frage;
    quizProgress.textContent = `${currentQuestionIndex + 1}/${questions.length}`;
    answersContainer.innerHTML = "";
    explanationBox.style.display = "none";
    btnNext.style.display = "none";

    const shuffledAnswers = question.antworten.map((answer, index) => ({
        text: answer,
        isCorrect: index === question.richtige_antwort_index
    }));

    shuffleArray(shuffledAnswers);

    shuffledAnswers.forEach((answerObj) => {
        const button = document.createElement("button");
        button.textContent = answerObj.text;
        button.classList.add("btn", "btn-answer");
        button.onclick = () => selectAnswer(button, answerObj.isCorrect, shuffledAnswers);
        answersContainer.appendChild(button);
    });
}

function selectAnswer(clickedButton, isCorrect, shuffledAnswers) {
    const question = questions[currentQuestionIndex];
    const buttons = answersContainer.querySelectorAll("button");

    if (isCorrect) {
        score++;
    }

    buttons.forEach((btn, index) => {
        btn.disabled = true;

        if (shuffledAnswers[index].isCorrect) {
            btn.classList.add("correct");
        }
    });

    if (!isCorrect) {
        clickedButton.classList.add("wrong");
    }

    explanationText.textContent = question.erklaerung || "Keine Erklärung vorhanden.";
    explanationBox.style.display = "block";
    btnNext.style.display = "inline-flex";
}

function nextQuestion() {
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        window.location.href = `./result.html?score=${score}&total=${questions.length}&cat=${currentCategory}`;
    }
}

loadQuestions();