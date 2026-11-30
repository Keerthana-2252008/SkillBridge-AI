
// =================================
// SKILLBRIDGE AI - LEARNING ROADMAP
// =================================

(() => {

    // =================================
    // 1. CAREER ROADMAP DATA
    // =================================

    const careerRoadmaps = {

        "Software Developer": [
            "Learn C or Python Basics",
            "Practice Data Structures and Algorithms",
            "Learn HTML and CSS",
            "Learn JavaScript",
            "Learn SQL and Databases",
            "Learn Git and GitHub",
            "Learn Backend Development",
            "Build a Full-Stack Project",
            "Practice Coding Interview Questions"
        ],

        "AI Engineer": [
            "Learn Python Programming",
            "Study Mathematics for AI",
            "Learn NumPy and Pandas",
            "Learn Machine Learning",
            "Study Deep Learning Basics",
            "Learn AI Model Evaluation",
            "Learn Generative AI Fundamentals",
            "Build an AI Project"
        ],

        "Data Analyst": [
            "Learn Excel",
            "Learn SQL",
            "Learn Python Basics",
            "Practice Pandas",
            "Learn Data Visualization",
            "Learn Power BI",
            "Practice Statistics",
            "Build a Data Analytics Project"
        ],

        "Web Developer": [
            "Learn HTML",
            "Learn CSS",
            "Learn JavaScript",
            "Learn Responsive Web Design",
            "Learn React",
            "Learn Node.js and Express",
            "Learn SQL or MongoDB",
            "Build a Web Application"
        ],

        "Data Engineer": [
            "Learn Python",
            "Learn SQL",
            "Learn Data Processing with Pandas",
            "Understand ETL Pipelines",
            "Learn Data Warehousing",
            "Learn Cloud Fundamentals",
            "Learn Big Data Basics",
            "Build an ETL Project"
        ],

        "Cybersecurity": [
            "Learn Networking Basics",
            "Learn Linux Fundamentals",
            "Learn Python Basics",
            "Study Cybersecurity Fundamentals",
            "Learn Security Monitoring",
            "Understand Web Security",
            "Learn Security Best Practices",
            "Complete a Cybersecurity Learning Project"
        ]
    };

    // =================================
    // 2. CHECK LOGIN
    // =================================

    const loggedInUserData =
        sessionStorage.getItem("loggedInUser");

    if (!loggedInUserData) {
        window.location.replace("login.html");
        return;
    }

    const user = JSON.parse(loggedInUserData);

    const API = "https://skillbridge-ai-1-qjch.onrender.com";

    // =================================
    // 3. CREATE ROADMAP SECTION
    // =================================

    function createRoadmapSection() {

        // Avoid creating the section twice

        if (document.getElementById("learningRoadmap")) {
            return;
        }

        const section = document.createElement("section");

        section.id = "learningRoadmap";
        section.className = "features dashboard-section";

        section.innerHTML = `
            <div class="section-heading">
                <div>
                    <p class="section-label">YOUR LEARNING JOURNEY</p>
                    <h2>My Learning Roadmap</h2>
                </div>
            </div>

            <p>
                Follow your career roadmap step by step
                and track your completed stages.
            </p>

            <div class="register-container">

                <label for="roadmapCareer">
                    Select Career Goal
                </label>

                <select id="roadmapCareer">
                    <option value="">Choose a career</option>

                    <option value="Software Developer">
                        Software Developer
                    </option>

                    <option value="AI Engineer">
                        AI Engineer
                    </option>

                    <option value="Data Analyst">
                        Data Analyst
                    </option>

                    <option value="Web Developer">
                        Web Developer
                    </option>

                    <option value="Data Engineer">
                        Data Engineer
                    </option>

                    <option value="Cybersecurity">
                        Cybersecurity
                    </option>
                </select>

                <button type="button" id="showRoadmapButton">
                    Show Roadmap
                </button>

                <p id="roadmapMessage"></p>

            </div>

            <div id="roadmapSummary"></div>

            <div class="feature-container" id="roadmapContainer">
                <p>Loading your career roadmap...</p>
            </div>
        `;

        // Insert roadmap into dashboard

        const recommendationsSection =
            document.getElementById("skillRecommendations");

        const dashboardMain =
            document.querySelector(".dashboard-main");

        if (recommendationsSection) {

            recommendationsSection.parentNode.insertBefore(
                section,
                recommendationsSection.nextSibling
            );

        } else if (dashboardMain) {

            dashboardMain.appendChild(section);

        } else {

            document.body.appendChild(section);
        }

        document
            .getElementById("showRoadmapButton")
            .addEventListener("click", showRoadmap);

        document
            .getElementById("roadmapCareer")
            .addEventListener("change", showRoadmap);
    }

    // =================================
    // 4. GET SAVED ROADMAP PROGRESS
    // =================================

    function getRoadmapProgress(career) {

        const savedProgress =
            localStorage.getItem("roadmap_" + career);

        if (savedProgress) {

            try {
                return JSON.parse(savedProgress);
            } catch (error) {
                console.error(
                    "Unable to read roadmap progress:",
                    error
                );
            }
        }

        return [];
    }

    // =================================
    // 5. SAVE ROADMAP PROGRESS
    // =================================

    function saveRoadmapProgress(career, completedSteps) {

        localStorage.setItem(
            "roadmap_" + career,
            JSON.stringify(completedSteps)
        );
    }

    // =================================
    // 6. DISPLAY ROADMAP
    // =================================

    function showRoadmap() {

        const career =
            document.getElementById("roadmapCareer").value;

        const container =
            document.getElementById("roadmapContainer");

        const summary =
            document.getElementById("roadmapSummary");

        const message =
            document.getElementById("roadmapMessage");

        if (!career) {

            container.innerHTML =
                "<p>Please select a career goal.</p>";

            summary.innerHTML = "";
            message.textContent = "";

            return;
        }

        const steps = careerRoadmaps[career];

        if (!steps) {

            container.innerHTML =
                "<p>Roadmap is not available for this career.</p>";

            summary.innerHTML = "";
            return;
        }

        const completedSteps =
            getRoadmapProgress(career);

        container.innerHTML = "";

        // Create roadmap step cards

        steps.forEach((step, index) => {

            const isCompleted =
                completedSteps.includes(index);

            const card = document.createElement("div");

            card.className = "card roadmap-card";

            const heading = document.createElement("h3");

            heading.textContent =
                "Step " + (index + 1) + ": " + step;

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = isCompleted;

            checkbox.addEventListener("change", function() {

                let updatedSteps =
                    getRoadmapProgress(career);

                if (checkbox.checked) {

                    if (!updatedSteps.includes(index)) {
                        updatedSteps.push(index);
                    }

                } else {

                    updatedSteps =
                        updatedSteps.filter(
                            stepIndex => stepIndex !== index
                        );
                }

                saveRoadmapProgress(
                    career,
                    updatedSteps
                );

                showRoadmap();
            });

            const label = document.createElement("label");

            label.textContent = isCompleted
                ? "Completed"
                : "Mark as completed";

            label.style.marginLeft = "10px";

            const checkboxContainer =
                document.createElement("div");

            checkboxContainer.appendChild(checkbox);
            checkboxContainer.appendChild(label);

            card.appendChild(heading);
            card.appendChild(checkboxContainer);

            container.appendChild(card);
        });

        // =================================
        // 7. ROADMAP SUMMARY
        // =================================

        const completedCount =
            completedSteps.length;

        const totalSteps =
            steps.length;

        const percentage =
            Math.round(
                (completedCount / totalSteps) * 100
            );

        summary.innerHTML = `
            <div class="card roadmap-summary-card">

                <h3>Roadmap Progress</h3>

                <p>
                    ${completedCount} of ${totalSteps}
                    steps completed
                </p>

                <div class="progress-bar-container">
                    <div
                        class="progress-bar"
                        style="width: ${percentage}%;">
                    </div>
                </div>

                <h3>${percentage}% Completed</h3>

            </div>
        `;

        if (percentage === 100) {

            message.textContent =
                "Congratulations! You completed this roadmap.";

        } else {

            message.textContent =
                "Keep learning and complete your next step!";
        }
    }

    // =================================
    // 8. LOAD CAREER GOAL FROM DATABASE
    // =================================

    async function loadSavedCareerGoal() {

        const careerSelect =
            document.getElementById("roadmapCareer");

        const message =
            document.getElementById("roadmapMessage");

        try {

            const response = await fetch(`${API}/profile`, {
                method: "GET",

                headers: {
                    "Authorization":
                        "Bearer " + user.access_token
                }
            });

            const data = await response.json();

            if (response.status === 401) {

                alert(
                    "Your session has expired. Please login again."
                );

                sessionStorage.removeItem("loggedInUser");

                window.location.replace("login.html");
                return;
            }

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    "Unable to load your career goal."
                );
            }

            const savedCareer =
                data.career_goal;

            if (
                savedCareer &&
                careerRoadmaps[savedCareer]
            ) {

                careerSelect.value = savedCareer;

                message.textContent =
                    "Your saved career goal: " + savedCareer;

                // Automatically display saved roadmap

                showRoadmap();

            } else {

                message.textContent =
                    "Please select your career goal to view your roadmap.";

                document.getElementById("roadmapContainer")
                    .innerHTML =
                    "<p>Select a career goal to begin.</p>";
            }

        } catch (error) {

            message.textContent =
                error.message ||
                "Unable to load your career goal.";

            console.error(
                "Roadmap career goal error:",
                error
            );
        }
    }

    // =================================
    // 9. START ROADMAP
    // =================================

    createRoadmapSection();

    loadSavedCareerGoal();

})();
