
 // =================================
// SKILLBRIDGE AI - SKILL RECOMMENDATIONS
// =================================

// Career goals and recommended skills
const careerRecommendations = {
    "Software Developer": [
        "C Programming",
        "Python",
        "JavaScript",
        "Data Structures and Algorithms",
        "SQL",
        "Git and GitHub"
    ],

    "AI Engineer": [
        "Python",
        "Mathematics for AI",
        "Machine Learning",
        "Deep Learning",
        "SQL",
        "Data Structures and Algorithms"
    ],

    "Data Analyst": [
        "Python",
        "SQL",
        "Excel",
        "Power BI",
        "Statistics",
        "Data Visualization"
    ],

    "Web Developer": [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Node.js",
        "MongoDB"
    ],

    "Data Engineer": [
        "Python",
        "SQL",
        "ETL",
        "Data Warehousing",
        "Apache Spark",
        "Cloud Fundamentals"
    ],

    "Cybersecurity": [
        "Networking",
        "Linux",
        "Python",
        "Cybersecurity Fundamentals",
        "Ethical Security Concepts",
        "Security Monitoring"
    ]
};

// =================================
// 1. CREATE RECOMMENDATIONS SECTION
// =================================

function createRecommendationsSection() {
    const resourcesSection = document.getElementById("learningResources");

    if (!resourcesSection) {
        return;
    }

    const section = document.createElement("section");

    section.id = "skillRecommendations";
    section.className = "features";

    section.innerHTML = `
        <h2>Skill Recommendations</h2>

        <p>
            Choose your career goal to discover
            skills that can help you prepare.
        </p>

        <div class="register-container">

            <label for="careerGoal">Select Career Goal</label>

            <select id="careerGoal">
                <option value="">Choose a career</option>
                <option value="Software Developer">Software Developer</option>
                <option value="AI Engineer">AI Engineer</option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="Web Developer">Web Developer</option>
                <option value="Data Engineer">Data Engineer</option>
                <option value="Cybersecurity">Cybersecurity</option>
            </select>

            <button type="button" id="recommendButton">
                Recommend Skills
            </button>

        </div>

        <div class="feature-container" id="recommendationsContainer">
            <p>Select a career goal to see recommended skills.</p>
        </div>
    `;

    resourcesSection.parentNode.insertBefore(
        section,
        resourcesSection.nextSibling
    );

    document.getElementById("recommendButton")
        .addEventListener("click", showRecommendations);
}

// =================================
// 2. SHOW RECOMMENDED SKILLS
// =================================

function showRecommendations() {
    const careerGoal = document.getElementById("careerGoal").value;

    const container = document.getElementById("recommendationsContainer");

    if (!careerGoal) {
        container.innerHTML = "<p>Please select a career goal.</p>";
        return;
    }

    const skills = careerRecommendations[careerGoal];

    container.innerHTML = "";

    skills.forEach(skill => {
        const card = document.createElement("div");
        card.className = "card";

        const title = document.createElement("h3");
        title.textContent = skill;

        const description = document.createElement("p");
        description.textContent =
            "Recommended skill for " + careerGoal;

        const button = document.createElement("button");
        button.textContent = "Find Learning Resources";

        button.addEventListener("click", function() {
            const searchUrl =
                "https://www.youtube.com/results?search_query=" +
                encodeURIComponent(skill + " beginner tutorial");

            window.open(
                searchUrl,
                "_blank",
                "noopener,noreferrer"
            );
        });

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(button);

        container.appendChild(card);
    });
}

// =================================
// 3. START RECOMMENDATIONS
// =================================

createRecommendationsSection();
