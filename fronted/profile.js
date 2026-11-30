
(() => {
    // =================================
    // 1. CHECK LOGIN
    // =================================

    const profileUserData = sessionStorage.getItem("loggedInUser");

    if (!profileUserData) {
        alert("Please login first!");
        window.location.replace("login.html");
        return;
    }

    const profileUser = JSON.parse(profileUserData);

    const API = "https://skillbridge-ai-1-qjch.onrender.com";

    if (!profileUser.access_token) {
        alert("Your session has expired. Please login again.");
        sessionStorage.removeItem("loggedInUser");
        window.location.replace("login.html");
        return;
    }

    // =================================
    // 2. CREATE PROFILE SECTION
    // =================================

    function createProfileSection() {

        let profileContainer = document.getElementById("userProfile");

        if (profileContainer) {
            profileContainer.remove();
        }

        profileContainer = document.createElement("section");
        profileContainer.id = "userProfile";

        profileContainer.innerHTML = `
            <h2>My Profile</h2>

            <div class="profile-details">
                <p>
                    <strong>Name:</strong>
                    <span id="profileName">Loading...</span>
                </p>

                <p>
                    <strong>Email:</strong>
                    <span id="profileEmail">Loading...</span>
                </p>

                <p>
                    <strong>User ID:</strong>
                    <span id="profileUserId">Loading...</span>
                </p>
            </div>

            <form id="profileForm">

                <label for="careerGoal">
                    Select Your Career Goal
                </label>

                <select id="careerGoal" required>
                    <option value="">Choose your career goal</option>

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
                </select>

                <button type="submit">
                    Save Career Goal
                </button>

                <p id="profileMessage"></p>

            </form>
        `;

        const pageContainer =
            document.querySelector("main") ||
            document.querySelector(".container") ||
            document.body;

        pageContainer.appendChild(profileContainer);
    }

    // =================================
    // 3. LOAD PROFILE FROM DATABASE
    // =================================

    async function loadProfile() {

        const profileMessage =
            document.getElementById("profileMessage");

        try {

            const response = await fetch(`${API}/profile`, {
                method: "GET",

                headers: {
                    "Authorization":
                        "Bearer " + profileUser.access_token
                }
            });

            const data = await response.json();

            if (response.status === 401) {
                alert("Your session has expired. Please login again.");

                sessionStorage.removeItem("loggedInUser");
                window.location.replace("login.html");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Unable to load profile."
                );
            }

            // Display profile details

            document.getElementById("profileName").textContent =
                data.name || "";

            document.getElementById("profileEmail").textContent =
                data.email || "";

            document.getElementById("profileUserId").textContent =
                data.id || "";

            // Load career goal from PostgreSQL

            document.getElementById("careerGoal").value =
                data.career_goal || "";

            profileMessage.textContent =
                "Profile loaded successfully.";

        } catch (error) {

            profileMessage.textContent =
                error.message || "Unable to load profile.";

            console.error("Profile loading error:", error);
        }
    }

    // =================================
    // 4. SAVE CAREER GOAL TO DATABASE
    // =================================

    async function saveCareerGoal(event) {

        event.preventDefault();

        const selectedGoal =
            document.getElementById("careerGoal").value;

        const profileMessage =
            document.getElementById("profileMessage");

        if (!selectedGoal) {
            profileMessage.textContent =
                "Please select a career goal.";

            return;
        }

        try {

            const response = await fetch(`${API}/profile`, {
                method: "PUT",

                headers: {
                    "Authorization":
                        "Bearer " + profileUser.access_token,

                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    career_goal: selectedGoal
                })
            });

            const data = await response.json();

            if (response.status === 401) {
                alert("Your session has expired. Please login again.");

                sessionStorage.removeItem("loggedInUser");
                window.location.replace("login.html");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Unable to save career goal."
                );
            }

            profileMessage.textContent =
                "Career goal saved successfully!";

        } catch (error) {

            profileMessage.textContent =
                error.message || "Unable to save career goal.";

            console.error("Career goal saving error:", error);
        }
    }

    // =================================
    // 5. START PROFILE
    // =================================

    createProfileSection();

    document
        .getElementById("profileForm")
        .addEventListener("submit", saveCareerGoal);

    loadProfile();

})();
