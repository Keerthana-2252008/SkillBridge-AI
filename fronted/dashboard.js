
 // =================================
 // 1. CHECK LOGIN
 // =================================

const loggedInUser = sessionStorage.getItem("loggedInUser");

if (!loggedInUser) {
    alert("Please login first!");
    window.location.replace("login.html");
}

const API = "https://skillbridge-ai-1-qjch.onrender.com";
const user = JSON.parse(loggedInUser);

// =================================
// 2. AUTHENTICATION HEADERS
// =================================

function getAuthHeaders(includeContentType = false) {
    const headers = {
        "Authorization": "Bearer " + user.access_token
    };

    if (includeContentType) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

// =================================
// 3. DISPLAY USER NAME
// =================================

const welcomeMessage = document.getElementById("welcomeMessage");

if (welcomeMessage) {
    welcomeMessage.innerText = "Welcome, " + user.name + "!";
}

const userIdInput = document.getElementById("userId");

if (userIdInput) {
    userIdInput.value = user.user_id;
    userIdInput.readOnly = true;
}

// =================================
// 4. LOAD ALL SKILLS
// =================================

async function loadSkills() {
    const container = document.getElementById("skillsContainer");

    if (!container) return;

    try {
        const response = await fetch(`${API}/skills`);
        const skills = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load skills");
        }

        container.innerHTML = "";

        skills.forEach(skill => {
            container.innerHTML += `
                <div class="card">
                    <h3>${skill.skill_name}</h3>
                    <p>${skill.description}</p>
                    <p>Category: ${skill.category}</p>

                    <button onclick="editSkill(${skill.id})">
                        Edit
                    </button>

                    <button onclick="deleteSkill(${skill.id})">
                        Delete
                    </button>
                </div>
            `;
        });

        if (skills.length === 0) {
            container.innerHTML = "<p>No skills available.</p>";
        }

        const totalSkills = document.getElementById("totalSkills");

        if (totalSkills) {
            totalSkills.innerText = skills.length;
        }

    } catch (error) {
        container.innerHTML = "Unable to load skills.";
    }
}

// =================================
// 5. LOAD SKILLS INTO DROPDOWN
// =================================

async function loadSkillOptions() {
    const skillDropdown = document.getElementById("progressSkillId");

    if (!skillDropdown) return;

    try {
        const response = await fetch(`${API}/skills`);
        const skills = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load skills");
        }

        skillDropdown.innerHTML =
            '<option value="">Select a skill</option>';

        skills.forEach(skill => {
            skillDropdown.innerHTML += `
                <option value="${skill.id}">
                    ${skill.skill_name}
                </option>
            `;
        });

    } catch (error) {
        skillDropdown.innerHTML =
            '<option value="">Unable to load skills</option>';
    }
}

// =================================
// 6. ADD A NEW SKILL
// =================================

const addSkillForm = document.getElementById("addSkillForm");

if (addSkillForm) {
    addSkillForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const skill = {
            skill_name: document.getElementById("skillName").value,
            description: document.getElementById("description").value,
            category: document.getElementById("category").value
        };

        try {
            const response = await fetch(`${API}/skills`, {
                method: "POST",
                headers: getAuthHeaders(true),
                body: JSON.stringify(skill)
            });

            const result = await response.json();

            document.getElementById("skillMessage").innerText =
                result.message || "Skill added successfully!";

            if (response.ok) {
                addSkillForm.reset();
                loadSkills();
                loadSkillOptions();
            }

        } catch (error) {
            document.getElementById("skillMessage").innerText =
                "Unable to add skill.";
        }
    });
}

// =================================
// 7. EDIT A SKILL
// =================================

async function editSkill(skillId) {
    const newName = prompt("Enter the new skill name:");

    if (newName === null || newName.trim() === "") return;

    const newDescription = prompt("Enter the new description:");

    if (newDescription === null || newDescription.trim() === "") return;

    const newCategory = prompt("Enter the new category:");

    if (newCategory === null || newCategory.trim() === "") return;

    try {
        const response = await fetch(`${API}/skills/${skillId}`, {
            method: "PUT",
            headers: getAuthHeaders(true),
            body: JSON.stringify({
                skill_name: newName.trim(),
                description: newDescription.trim(),
                category: newCategory.trim()
            })
        });

        const result = await response.json();
        alert(result.message);

        if (response.ok) {
            loadSkills();
            loadSkillOptions();
        }

    } catch (error) {
        alert("Unable to update skill.");
    }
}

// =================================
// 8. DELETE A SKILL
// =================================

async function deleteSkill(skillId) {
    const confirmDelete = confirm(
        "Do you want to delete this skill?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API}/skills/${skillId}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });

        const result = await response.json();
        alert(result.message);

        if (response.ok) {
            loadSkills();
            loadSkillOptions();
        }

    } catch (error) {
        alert("Unable to delete skill.");
    }
}

// =================================
// 9. ADD LEARNING PROGRESS
// =================================

const addProgressForm = document.getElementById("addProgressForm");

if (addProgressForm) {
    addProgressForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const progressData = {
            user_id: Number(user.user_id),
            skill_id: Number(
                document.getElementById("progressSkillId").value
            ),
            progress: Number(
                document.getElementById("progressValue").value
            ),
            status: document.getElementById("progressStatus").value
        };

        try {
            const response = await fetch(`${API}/progress`, {
                method: "POST",
                headers: getAuthHeaders(true),
                body: JSON.stringify(progressData)
            });

            const result = await response.json();

            document.getElementById("progressMessage").innerText =
                result.message || "Progress saved successfully!";

            if (response.ok) {
                addProgressForm.reset();

                if (userIdInput) {
                    userIdInput.value = user.user_id;
                }

                loadProgress();
            }

        } catch (error) {
            document.getElementById("progressMessage").innerText =
                "Unable to save progress.";
        }
    });
}

// =================================
// 10. LOAD LEARNING PROGRESS
// =================================

async function loadProgress() {
    const container = document.getElementById("progressContainer");

    if (!container) return;

    try {
        const response = await fetch(
            `${API}/progress?user_id=${user.user_id}`,
            {
                headers: getAuthHeaders()
            }
        );

        const progressList = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load progress");
        }

        container.innerHTML = "";

        let completedCount = 0;
        let totalPercentage = 0;

        progressList.forEach(item => {
            const percentage = Number(item.progress);

            if (item.status === "Completed") {
                completedCount++;
            }

            totalPercentage += percentage;

            container.innerHTML += `
                <div class="card">

                    <h3>
                        ${item.skill_name || "Skill ID: " + item.skill_id}
                    </h3>

                    <p>
                        Progress:
                        <span class="progress-percentage">
                            ${percentage}%
                        </span>
                    </p>

                    <div class="progress-bar-container">
                        <div class="progress-bar"
                             style="width: ${Math.max(0, Math.min(100, percentage))}%;">
                        </div>
                    </div>

                    <p>Status: ${item.status}</p>

                    <button onclick="editProgress(${item.id}, ${percentage}, '${item.status}')">
                        Edit Progress
                    </button>

                    <button onclick="deleteProgress(${item.id})">
                        Delete Progress
                    </button>

                </div>
            `;
        });

        if (progressList.length === 0) {
            container.innerHTML = "<p>No learning progress found.</p>";
        }

        document.getElementById("totalProgress").innerText =
            progressList.length;

        document.getElementById("completedProgress").innerText =
            completedCount;

        let average = 0;

        if (progressList.length > 0) {
            average = totalPercentage / progressList.length;
        }

        document.getElementById("averageProgress").innerText =
            average.toFixed(1) + "%";

    } catch (error) {
        container.innerHTML = "Unable to load learning progress.";
    }
}

// =================================
// 11. EDIT LEARNING PROGRESS
// =================================

async function editProgress(progressId, currentProgress, currentStatus) {
    const newProgress = prompt(
        "Enter new progress percentage (0-100):",
        currentProgress
    );

    if (newProgress === null) return;

    const progressNumber = Number(newProgress);

    if (
        newProgress.trim() === "" ||
        !Number.isFinite(progressNumber) ||
        progressNumber < 0 ||
        progressNumber > 100
    ) {
        alert("Please enter a number between 0 and 100.");
        return;
    }

    const newStatus = prompt(
        "Enter status: Not Started, In Progress, or Completed",
        currentStatus
    );

    if (newStatus === null) return;

    const allowedStatuses = [
        "Not Started",
        "In Progress",
        "Completed"
    ];

    if (!allowedStatuses.includes(newStatus.trim())) {
        alert("Please enter a valid status.");
        return;
    }

    try {
        const response = await fetch(`${API}/progress/${progressId}`, {
            method: "PUT",
            headers: getAuthHeaders(true),
            body: JSON.stringify({
                progress: progressNumber,
                status: newStatus.trim()
            })
        });

        const result = await response.json();

        alert(result.message || "Progress updated successfully!");

        if (response.ok) {
            loadProgress();
        }

    } catch (error) {
        alert("Unable to update progress.");
    }
}

// =================================
// 12. DELETE LEARNING PROGRESS
// =================================

async function deleteProgress(progressId) {
    const confirmDelete = confirm(
        "Do you want to delete this learning progress?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API}/progress/${progressId}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });

        const result = await response.json();

        alert(result.message || "Progress deleted successfully!");

        if (response.ok) {
            loadProgress();
        }

    } catch (error) {
        alert("Unable to delete progress.");
    }
}

// =================================
// 13. LOAD DASHBOARD DATA
// =================================

loadSkills();
loadSkillOptions();
loadProgress();
