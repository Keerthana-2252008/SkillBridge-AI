
// =================================
// SKILLBRIDGE AI - CAREER ASSISTANT
// =================================

// =================================
// 1. CREATE CAREER ASSISTANT SECTION
// =================================

function createCareerAssistant() {
    const roadmapSection =
        document.getElementById("learningRoadmap");

    if (!roadmapSection) {
        return;
    }

    const section = document.createElement("section");

    section.id = "careerAssistant";
    section.className = "features";

    section.innerHTML = `
        <h2>Career Assistant</h2>

        <p>
            Ask questions about careers, skills,
            learning plans, and beginner projects.
        </p>

        <div class="register-container">

            <form id="careerAssistantForm">

                <label for="careerQuestion">
                    Ask your career question
                </label>

                <textarea
                    id="careerQuestion"
                    placeholder="Example: What skills should I learn to become a software developer?"
                    rows="4"
                    required
                ></textarea>

                <button type="submit">
                    Get Career Guidance
                </button>

            </form>

        </div>

        <div class="feature-container" id="careerAnswer">
            <p>Your career guidance will appear here.</p>
        </div>
    `;

    roadmapSection.parentNode.insertBefore(
        section,
        roadmapSection.nextSibling
    );

    document.getElementById("careerAssistantForm")
        .addEventListener("submit", getCareerAnswer);
}

// =================================
// 2. CAREER GUIDANCE DATA
// =================================

const careerGuidance = {
    software: {
        title: "Software Developer",
        skills: [
            "Programming with C, Python, or JavaScript",
            "Data Structures and Algorithms",
            "SQL and database fundamentals",
            "Git and GitHub"
        ],
        projects: [
            "Student Result Management System",
            "Personal Portfolio Website",
            "Task Management Application"
        ]
    },

    ai: {
        title: "AI Engineer",
        skills: [
            "Python programming",
            "Mathematics and statistics",
            "NumPy and Pandas",
            "Machine Learning fundamentals"
        ],
        projects: [
            "Simple prediction project using a dataset",
            "Student performance analysis",
            "Beginner chatbot using a safe, documented API"
        ]
    },

    data: {
        title: "Data Analyst",
        skills: [
            "Excel",
            "SQL",
            "Python and Pandas",
            "Data visualization",
            "Basic statistics"
        ],
        projects: [
            "Sales data analysis",
            "Student marks dashboard",
            "Data visualization report"
        ]
    },

    web: {
        title: "Web Developer",
        skills: [
            "HTML",
            "CSS",
            "JavaScript",
            "Responsive web design",
            "React fundamentals",
            "Node.js and Express"
        ],
        projects: [
            "Personal portfolio",
            "Recipe website",
            "Student learning dashboard"
        ]
    },

    dataEngineering: {
        title: "Data Engineer",
        skills: [
            "Python",
            "SQL",
            "Pandas",
            "ETL pipelines",
            "Data warehousing",
            "Cloud fundamentals"
        ],
        projects: [
            "E-Commerce Sales ETL Pipeline",
            "CSV Data Cleaning Pipeline",
            "Sales Analytics Database"
        ]
    }
};

// =================================
// 3. GET CAREER GUIDANCE
// =================================

function getCareerAnswer(event) {
    event.preventDefault();

    const question =
        document.getElementById("careerQuestion")
            .value.trim().toLowerCase();

    const answerContainer =
        document.getElementById("careerAnswer");

    if (question === "") {
        answerContainer.textContent =
            "Please enter a career question.";
        return;
    }

    let guidance = null;

    // Detect career from question
    if (
        question.includes("software") ||
        question.includes("programmer") ||
        question.includes("coding") ||
        question.includes("developer")
    ) {
        guidance = careerGuidance.software;
    }

    else if (
        question.includes("ai") ||
        question.includes("artificial intelligence") ||
        question.includes("machine learning")
    ) {
        guidance = careerGuidance.ai;
    }

    else if (
        question.includes("data analyst") ||
        question.includes("analytics")
    ) {
        guidance = careerGuidance.data;
    }

    else if (
        question.includes("web") ||
        question.includes("website") ||
        question.includes("frontend") ||
        question.includes("front-end")
    ) {
        guidance = careerGuidance.web;
    }

    else if (
        question.includes("data engineer") ||
        question.includes("etl") ||
        question.includes("data pipeline")
    ) {
        guidance = careerGuidance.dataEngineering;
    }

    // =================================
    // 4. DISPLAY CAREER GUIDANCE
    // =================================

    if (guidance) {
        answerContainer.innerHTML = "";

        const card = document.createElement("div");
        card.className = "card";

        const heading = document.createElement("h3");
        heading.textContent =
            "Career Guidance: " + guidance.title;

        const skillHeading = document.createElement("h4");
        skillHeading.textContent = "Skills to Learn";

        const skillList = document.createElement("ul");

        guidance.skills.forEach(skill => {
            const item = document.createElement("li");
            item.textContent = skill;
            skillList.appendChild(item);
        });

        const projectHeading = document.createElement("h4");
        projectHeading.textContent = "Beginner Project Ideas";

        const projectList = document.createElement("ul");

        guidance.projects.forEach(project => {
            const item = document.createElement("li");
            item.textContent = project;
            projectList.appendChild(item);
        });

        const tip = document.createElement("p");
        tip.textContent =
            "Tip: Learn one skill at a time, practice regularly, " +
            "and build projects to apply what you learn.";

        card.appendChild(heading);
        card.appendChild(skillHeading);
        card.appendChild(skillList);
        card.appendChild(projectHeading);
        card.appendChild(projectList);
        card.appendChild(tip);

        answerContainer.appendChild(card);
    }

    else {
        answerContainer.innerHTML = `
            <div class="card">
                <h3>Career Assistant</h3>

                <p>
                    I can currently provide guidance for:
                </p>

                <ul>
                    <li>Software Developer</li>
                    <li>AI Engineer</li>
                    <li>Data Analyst</li>
                    <li>Web Developer</li>
                    <li>Data Engineer</li>
                </ul>

                <p>
                    Try asking:
                    "What skills should I learn for a Data Analyst career?"
                </p>
            </div>
        `;
    }
}

// =================================
// 5. START CAREER ASSISTANT
// =================================

createCareerAssistant();
