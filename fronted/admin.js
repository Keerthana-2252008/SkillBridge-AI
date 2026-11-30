
const API = "https://skillbridge-ai-1-qjch.onrender.com";

// =================================
// 1. CHECK ADMIN LOGIN
// =================================

const loggedInUser = JSON.parse(
    sessionStorage.getItem("loggedInUser") || "null"
);

if (!loggedInUser || !loggedInUser.access_token) {
    alert("Please login first!");
    window.location.replace("login.html");
}

if (loggedInUser && loggedInUser.role !== "admin") {
    alert("Access denied! Admin only.");
    window.location.replace("dashboard.html");
}

// =================================
// 2. GLOBAL DATA
// =================================

let allUsers = [];
let allSkills = [];

// =================================
// 3. API HEADERS
// =================================

function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + loggedInUser.access_token
    };
}

// =================================
// 4. SHOW MESSAGE
// =================================

function showAdminMessage(message, type = "success") {
    const messageBox = document.getElementById("adminMessage");

    messageBox.textContent = message;
    messageBox.className = "message " + type;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    setTimeout(() => {
        messageBox.className = "message";
        messageBox.textContent = "";
    }, 4000);
}

// =================================
// 5. LOAD STATISTICS
// =================================

async function loadStats() {
    try {
        const response = await fetch(`${API}/admin/stats`, {
            headers: getHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load statistics");
        }

        document.getElementById("totalUsers").textContent =
            data.total_users ?? 0;

        document.getElementById("totalSkills").textContent =
            data.total_skills ?? 0;

        document.getElementById("totalProgress").textContent =
            data.total_progress ?? 0;

        document.getElementById("completedProgress").textContent =
            data.completed_progress ?? 0;

        document.getElementById("averageProgress").textContent =
            (data.average_progress ?? 0) + "%";

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 6. LOAD USERS
// =================================

async function loadUsers() {
    try {
        const response = await fetch(`${API}/admin/users`, {
            headers: getHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load users");
        }

        allUsers = Array.isArray(data) ? data : [];
        displayUsers();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 7. DISPLAY / SEARCH / FILTER USERS
// =================================

function displayUsers() {
    const table = document.getElementById("usersTable");

    const searchText = document
        .getElementById("userSearch")
        .value
        .trim()
        .toLowerCase();

    const roleFilter = document
        .getElementById("userRoleFilter")
        .value;

    const filteredUsers = allUsers.filter(user => {
        const name = (user.name || "").toLowerCase();
        const email = (user.email || "").toLowerCase();
        const role = (user.role || "user").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            email.includes(searchText);

        const matchesRole =
            roleFilter === "all" || role === roleFilter;

        return matchesSearch && matchesRole;
    });

    table.innerHTML = "";

    if (filteredUsers.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No users found.
                </td>
            </tr>
        `;
        return;
    }

    filteredUsers.forEach(user => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = user.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = user.name || "";

        const emailCell = document.createElement("td");
        emailCell.textContent = user.email || "";

        const roleCell = document.createElement("td");
        const roleBadge = document.createElement("span");
        roleBadge.className = "role-badge";
        roleBadge.textContent = user.role || "user";
        roleCell.appendChild(roleBadge);

        const actionCell = document.createElement("td");

        const roleButton = document.createElement("button");
        roleButton.className = "action-btn edit-btn";
        roleButton.textContent =
            user.role === "admin" ? "Make User" : "Make Admin";

        roleButton.addEventListener("click", () => {
            changeUserRole(user);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteUser(user);
        });

        actionCell.appendChild(roleButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(emailCell);
        row.appendChild(roleCell);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// =================================
// 8. CHANGE USER ROLE
// =================================

async function changeUserRole(user) {
    const newRole = user.role === "admin" ? "user" : "admin";

    const confirmed = confirm(
        `Change ${user.name}'s role to ${newRole}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API}/admin/users/${user.id}/role`,
            {
                method: "PUT",
                headers: getHeaders(),
                body: JSON.stringify({
                    role: newRole
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to change role");
        }

        showAdminMessage("User role updated successfully!");

        await loadUsers();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 9. DELETE USER
// =================================

async function deleteUser(user) {
    if (Number(user.id) === Number(loggedInUser.user_id)) {
        showAdminMessage("You cannot delete your own account here.", "error");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete ${user.name}?\n\nThis will also delete their learning progress.`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API}/admin/users/${user.id}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete user");
        }

        showAdminMessage("User deleted successfully!");

        await loadUsers();
        await loadStats();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 10. LOAD SKILLS
// =================================

async function loadSkills() {
    try {
        const response = await fetch(`${API}/admin/skills`, {
            headers: getHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load skills");
        }

        allSkills = Array.isArray(data) ? data : [];
        displaySkills();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 11. DISPLAY / SEARCH SKILLS
// =================================

function displaySkills() {
    const table = document.getElementById("skillsTable");

    const searchText = document
        .getElementById("skillSearch")
        .value
        .trim()
        .toLowerCase();

    const filteredSkills = allSkills.filter(skill => {
        const name = (skill.skill_name || "").toLowerCase();
        const category = (skill.category || "").toLowerCase();

        return name.includes(searchText) ||
               category.includes(searchText);
    });

    table.innerHTML = "";

    if (filteredSkills.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No skills found.
                </td>
            </tr>
        `;
        return;
    }

    filteredSkills.forEach(skill => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = skill.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = skill.skill_name || "";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = skill.category || "";

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = skill.description || "";

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editSkill(skill);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteSkill(skill);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(categoryCell);
        row.appendChild(descriptionCell);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// =================================
// 12. ADD OR UPDATE SKILL
// =================================

document.getElementById("skillForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const skillId = document.getElementById("skillId").value;

    const skillData = {
        skill_name: document.getElementById("skillName").value.trim(),
        category: document.getElementById("skillCategory").value.trim(),
        description: document.getElementById("skillDescription").value.trim()
    };

    if (!skillData.skill_name || !skillData.category) {
        showAdminMessage("Please enter skill name and category.", "error");
        return;
    }

    const url = skillId
        ? `${API}/admin/skills/${skillId}`
        : `${API}/admin/skills`;

    const method = skillId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: getHeaders(),
            body: JSON.stringify(skillData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save skill");
        }

        showAdminMessage(
            skillId ? "Skill updated successfully!" : "Skill added successfully!"
        );

        resetSkillForm();

        await loadSkills();
        await loadStats();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
});

// =================================
// 13. EDIT SKILL
// =================================

function editSkill(skill) {
    document.getElementById("skillId").value = skill.id;
    document.getElementById("skillName").value = skill.skill_name || "";
    document.getElementById("skillCategory").value = skill.category || "";
    document.getElementById("skillDescription").value = skill.description || "";

    document.getElementById("skillSubmitBtn").textContent = "Update Skill";
    document.getElementById("cancelEditBtn").style.display = "inline-block";

    document.getElementById("skillForm").scrollIntoView({
        behavior: "smooth"
    });
}

// =================================
// 14. RESET SKILL FORM
// =================================

function resetSkillForm() {
    document.getElementById("skillForm").reset();
    document.getElementById("skillId").value = "";

    document.getElementById("skillSubmitBtn").textContent = "Add Skill";
    document.getElementById("cancelEditBtn").style.display = "none";
}

document.getElementById("cancelEditBtn").addEventListener("click", resetSkillForm);

// =================================
// 15. DELETE SKILL
// =================================

async function deleteSkill(skill) {
    const confirmed = confirm(
        `Are you sure you want to delete "${skill.skill_name}"?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API}/admin/skills/${skill.id}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Unable to delete skill. It may be linked to learning progress."
            );
        }

        showAdminMessage("Skill deleted successfully!");

        await loadSkills();
        await loadStats();

    } catch (error) {
        showAdminMessage(error.message, "error");
    }
}

// =================================
// 16. SEARCH AND FILTER EVENTS
// =================================

document.getElementById("userSearch").addEventListener("input", displayUsers);

document.getElementById("userRoleFilter").addEventListener("change", displayUsers);

document.getElementById("skillSearch").addEventListener("input", displaySkills);

// =================================
// 17. REFRESH DASHBOARD
// =================================

document.getElementById("refreshBtn").addEventListener("click", loadAdminDashboard);

async function loadAdminDashboard() {
    await Promise.all([
        loadStats(),
        loadUsers(),
        loadSkills()
    ]);
}

// =================================
// 18. START DASHBOARD
// =================================

loadAdminDashboard();
