
const careerReadinessData = {
    "Software Developer": ["Python", "JavaScript", "DSA", "SQL", "Git"],
    "AI Engineer": ["Python", "SQL", "Machine Learning", "Data Structures", "Statistics"],
    "Data Analyst": ["SQL", "Python", "Excel", "Data Visualization", "Statistics"],
    "Web Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js"],
    "Data Engineer": ["Python", "SQL", "Pandas", "ETL", "Data Warehousing"]
};

// =================================
// CREATE CAREER READINESS SECTION
// =================================

function createCareerReadinessSection() {
    const assistantSection = document.getElementById("careerAssistant");

    if (!assistantSection) {
        console.error("Career Assistant section not found.");
        return;
    }

    if (document.getElementById("careerReadiness")) {
        return;
    }

    const section = document.createElement("section");
    section.id = "careerReadiness";
    section.className = "features";

    section.innerHTML = `
        <h2>Career Readiness Checker</h2>

        <p>Check your learning progress for your selected career.</p>

        <label for="readinessCareer">Select Career</label>

        <select id="readinessCareer">
            <option value="">Choose a career</option>
            <option value="Software Developer">Software Developer</option>
            <option value="AI Engineer">AI Engineer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="Web Developer">Web Developer</option>
            <option value="Data Engineer">Data Engineer</option>
        </select>

        <button id="checkReadinessBtn">Check Readiness</button>

        <div id="readinessResult"></div>
    `;

    assistantSection.parentNode.insertBefore(
        section,
        assistantSection.nextSibling
    );

    document
        .getElementById("checkReadinessBtn")
        .addEventListener("click", checkCareerReadiness);
}

// =================================
// CHECK CAREER READINESS
// =================================

async function checkCareerReadiness() {
    const career = document.getElementById("readinessCareer").value;
    const resultContainer = document.getElementById("readinessResult");

    if (!career) {
        resultContainer.textContent = "Please select a career first.";
        return;
    }

    const loggedInUser = sessionStorage.getItem("loggedInUser");

    if (!loggedInUser) {
        resultContainer.textContent = "Please login first.";
        return;
    }

    const user = JSON.parse(loggedInUser);

    try {
        const skillsResponse = await fetch(
            "http://127.0.0.1:5000/skills"
        );

        if (!skillsResponse.ok) {
            throw new Error("Skills API error: " + skillsResponse.status);
        }

        const progressResponse = await fetch(
            `http://127.0.0.1:5000/progress?user_id=${user.user_id}`
        );

        if (!progressResponse.ok) {
            throw new Error("Progress API error: " + progressResponse.status);
        }

        const skills = await skillsResponse.json();
        const progress = await progressResponse.json();

        const requiredSkills = careerReadinessData[career];

        // Safely get skill names from API
        const getSkillName = item => {
            return String(
                item.name || item.skill_name || item.skill || ""
            ).toLowerCase().trim();
        };

        // Create progress map
        const progressMap = {};

        progress.forEach(item => {
            const skillName = getSkillName(item);

            if (skillName) {
                progressMap[skillName] = Math.max(
                    progressMap[skillName] || 0,
                    Number(item.progress) || 0
                );
            }
        });

        let totalProgress = 0;

        const skillResults = requiredSkills.map(skill => {
            const skillName = skill.toLowerCase().trim();

            const matchingSkill = skills.find(item =>
                getSkillName(item) === skillName
            );

            const currentProgress = matchingSkill
                ? progressMap[skillName] || 0
                : 0;

            totalProgress += currentProgress;

            return {
                name: skill,
                exists: Boolean(matchingSkill),
                progress: currentProgress
            };
        });

        const readinessPercentage = Math.round(
            totalProgress / requiredSkills.length
        );

        displayCareerReadiness(
            career,
            readinessPercentage,
            skillResults
        );

    } catch (error) {
        console.error("Career Readiness Error:", error);

        resultContainer.textContent =
            "Error: " + error.message;
    }
}

// =================================
// DISPLAY CAREER READINESS
// =================================

function displayCareerReadiness(career, percentage, skillResults) {
    const resultContainer = document.getElementById("readinessResult");

    resultContainer.innerHTML = "";

    const card = document.createElement("div");
    card.className = "card";

    // Career heading
    const heading = document.createElement("h3");
    heading.textContent = career + " Readiness";

    // Readiness percentage
    const score = document.createElement("h2");
    score.textContent = percentage + "%";

    // Progress bar container
    const progressBarContainer = document.createElement("div");
    progressBarContainer.style.width = "100%";
    progressBarContainer.style.height = "18px";
    progressBarContainer.style.backgroundColor = "#e5e7eb";
    progressBarContainer.style.borderRadius = "10px";
    progressBarContainer.style.overflow = "hidden";
    progressBarContainer.style.margin = "15px 0";

    // Progress bar
    const progressBar = document.createElement("div");
    progressBar.style.width = percentage + "%";
    progressBar.style.height = "100%";
    progressBar.style.backgroundColor = "#4f46e5";
    progressBar.style.transition = "width 0.5s ease";

    progressBarContainer.appendChild(progressBar);

    // Readiness message
    const message = document.createElement("p");

    if (percentage === 100) {
        message.textContent =
            "Excellent! You have completed the tracked learning progress for these skills.";
    } else if (percentage >= 50) {
        message.textContent =
            "Good progress! Continue learning the remaining skills.";
    } else {
        message.textContent =
            "Keep learning step by step. Start with the beginner skills.";
    }

    // Skills heading
    const skillHeading = document.createElement("h4");
    skillHeading.textContent = "Required Skills";

    const list = document.createElement("ul");

    // Display skill progress and status
    skillResults.forEach(skill => {
        const item = document.createElement("li");
        item.style.marginBottom = "10px";

        const skillName = document.createElement("span");
        skillName.textContent =
            skill.name + " - " + skill.progress + "% ";

        const status = document.createElement("span");

        if (skill.progress >= 100) {
            status.textContent = "Completed";
            status.style.color = "green";
        } else if (skill.progress > 0) {
            status.textContent = "In Progress";
            status.style.color = "#d97706";
        } else {
            status.textContent = "Not Started";
            status.style.color = "#6b7280";
        }

        item.appendChild(skillName);
        item.appendChild(status);

        list.appendChild(item);
    });

    // Add elements to card
    card.appendChild(heading);
    card.appendChild(score);
    card.appendChild(progressBarContainer);
    card.appendChild(message);
    card.appendChild(skillHeading);
    card.appendChild(list);

    resultContainer.appendChild(card);
}

// =================================
// START FEATURE
// =================================

createCareerReadinessSection();
