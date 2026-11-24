
 // =================================
// SKILLBRIDGE AI - LEARNING RESOURCES
// =================================

const RESOURCE_API = "http://127.0.0.1:5000";

// =================================
// 1. LEARNING RESOURCE LINKS
// =================================

const learningResources = {
    python: [
        {
            name: "Python Official Tutorial",
            description: "Learn Python basics and programming concepts.",
            url: "https://docs.python.org/3/tutorial/"
        },
        {
            name: "Python Beginner Videos",
            description: "Find beginner-friendly Python video lessons.",
            url: "https://www.youtube.com/results?search_query=python+beginner+tutorial"
        }
    ],

    javascript: [
        {
            name: "JavaScript Guide - MDN",
            description: "Learn JavaScript fundamentals.",
            url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
        },
        {
            name: "JavaScript Beginner Videos",
            description: "Learn JavaScript through video tutorials.",
            url: "https://www.youtube.com/results?search_query=javascript+beginner+tutorial"
        }
    ],

    sql: [
        {
            name: "PostgreSQL Tutorial",
            description: "Learn SQL using PostgreSQL.",
            url: "https://www.postgresql.org/docs/current/tutorial.html"
        },
        {
            name: "SQL Beginner Videos",
            description: "Practice SQL with beginner tutorials.",
            url: "https://www.youtube.com/results?search_query=sql+beginner+tutorial"
        }
    ],

    html: [
        {
            name: "HTML Learning - MDN",
            description: "Learn how to create web page structure.",
            url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content"
        }
    ],

    css: [
        {
            name: "CSS Learning - MDN",
            description: "Learn styling, layouts, and responsive design.",
            url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics"
        }
    ],

    c: [
        {
            name: "C Programming Videos",
            description: "Learn C programming from the basics.",
            url: "https://www.youtube.com/results?search_query=c+programming+beginner+tutorial"
        }
    ],

    dsa: [
        {
            name: "Data Structures and Algorithms",
            description: "Learn data structures and algorithms.",
            url: "https://www.youtube.com/results?search_query=data+structures+and+algorithms+beginner"
        }
    ],

    "data engineering": [
        {
            name: "Data Engineering Videos",
            description: "Learn ETL, data pipelines, and data processing.",
            url: "https://www.youtube.com/results?search_query=data+engineering+beginner+tutorial"
        }
    ]
};

// =================================
// 2. GET RESOURCES FOR A SKILL
// =================================

function getResourcesForSkill(skillName) {
    const name = skillName.toLowerCase();

    for (const topic in learningResources) {
        if (name.includes(topic)) {
            return learningResources[topic];
        }
    }

    // General resources for skills not listed above
    return [
        {
            name: `Learn ${skillName} - Tutorials`,
            description: `Find beginner tutorials for ${skillName}.`,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName + " beginner tutorial")}`
        },
        {
            name: `Learn ${skillName} - Learning Resources`,
            description: `Find learning materials for ${skillName}.`,
            url: `https://www.google.com/search?q=${encodeURIComponent(skillName + " beginner learning resources")}`
        }
    ];
}

// =================================
// 3. CREATE LEARNING RESOURCES SECTION
// =================================

function createResourcesSection() {
    const addSkillSection = document.getElementById("addSkill");

    if (!addSkillSection) {
        return;
    }

    const section = document.createElement("section");

    section.id = "learningResources";
    section.className = "features";

    section.innerHTML = `
        <h2>Learning Resources</h2>

        <p>
            Explore tutorials and learning materials
            for the skills you are learning.
        </p>

        <div class="feature-container" id="resourcesContainer">
            <p>Loading learning resources...</p>
        </div>
    `;

    // Insert resources section before Add Skill
    addSkillSection.parentNode.insertBefore(
        section,
        addSkillSection
    );
}

// =================================
// 4. DISPLAY RESOURCE CARDS
// =================================

function displayLearningResources(skills) {
    const container = document.getElementById("resourcesContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (skills.length === 0) {
        container.innerHTML = `
            <p>
                Add a skill to see its learning resources.
            </p>
        `;
        return;
    }

    skills.forEach(skill => {
        const card = document.createElement("div");
        card.className = "card";

        const title = document.createElement("h3");
        title.textContent = skill.skill_name;

        const category = document.createElement("p");
        category.textContent = "Category: " + skill.category;

        card.appendChild(title);
        card.appendChild(category);

        const resources = getResourcesForSkill(skill.skill_name);

        resources.forEach(resource => {
            const resourceTitle = document.createElement("h4");
            resourceTitle.textContent = resource.name;

            const description = document.createElement("p");
            description.textContent = resource.description;

            const link = document.createElement("a");
            link.href = resource.url;
            link.textContent = "Open Resource";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            card.appendChild(resourceTitle);
            card.appendChild(description);
            card.appendChild(link);
        });

        container.appendChild(card);
    });
}

// =================================
// 5. LOAD SKILLS FROM BACKEND
// =================================

async function loadLearningResources() {
    const container = document.getElementById("resourcesContainer");

    try {
        const response = await fetch(`${RESOURCE_API}/skills`);

        if (!response.ok) {
            throw new Error("Unable to load skills");
        }

        const skills = await response.json();

        displayLearningResources(skills);

    } catch (error) {
        if (container) {
            container.innerHTML = `
                <p>Unable to load learning resources.</p>
            `;
        }
    }
}

// =================================
// 6. START LEARNING RESOURCES
// =================================

createResourcesSection();
loadLearningResources();
