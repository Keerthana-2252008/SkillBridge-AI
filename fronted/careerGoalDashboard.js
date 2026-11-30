
(() => {

    // =================================
    // 1. CHECK LOGIN
    // =================================

    const loggedInUserData =
        sessionStorage.getItem("loggedInUser");

    if (!loggedInUserData) {
        window.location.replace("login.html");
        return;
    }

    const user = JSON.parse(loggedInUserData);

    const API ="https://skillbridge-ai-1-qjch.onrender.com";

    // =================================
    // 2. LOAD CAREER GOAL
    // =================================

    async function loadCareerGoal() {

        const careerGoalElement =
            document.getElementById("dashboardCareerGoal");

        const messageElement =
            document.getElementById("careerGoalMessage");

        if (!careerGoalElement) {
            console.error("Career goal element not found.");
            return;
        }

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
                alert("Your session has expired. Please login again.");

                sessionStorage.removeItem("loggedInUser");
                window.location.replace("login.html");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error ||
                    "Unable to load career goal."
                );
            }

            if (data.career_goal) {

                careerGoalElement.textContent =
                    data.career_goal;

                if (messageElement) {
                    messageElement.textContent =
                        "Your career goal is saved.";
                }

            } else {

                careerGoalElement.textContent =
                    "No career goal selected";

                if (messageElement) {
                    messageElement.textContent =
                        "Please select your career goal in your Profile.";
                }
            }

        } catch (error) {

            careerGoalElement.textContent =
                "Unable to load career goal";

            if (messageElement) {
                messageElement.textContent =
                    error.message;
            }

            console.error("Career goal error:", error);
        }
    }

    // =================================
    // 3. START
    // =================================

    loadCareerGoal();

})();
