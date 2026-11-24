
document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("dashboardSidebar");
    const menuToggle = document.getElementById("menuToggle");
    const overlay = document.getElementById("sidebarOverlay");
    const logoutButton = document.getElementById("logoutButton");

    const navigationLinks = document.querySelectorAll(".sidebar-link");

    // Open mobile sidebar
    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
        overlay.classList.toggle("show");
    });

    // Close mobile sidebar
    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    }

    overlay.addEventListener("click", closeSidebar);

    // Sidebar navigation
    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = link.getAttribute("href");
            const targetSection = document.querySelector(targetId);

            if (!targetSection) {
                event.preventDefault();
                return;
            }

            event.preventDefault();

            targetSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            // Update active menu
            navigationLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");

            closeSidebar();

        });

    });

    // Highlight active section while scrolling
    const sections = document.querySelectorAll(
        "#summary, #skills, #addSkill, #addProgress, #progress, " +
        "#learningRoadmap, #careerAssistant, #careerReadiness"
    );

    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                navigationLinks.forEach(function (link) {
                    link.classList.remove("active");
                });

                const activeLink = document.querySelector(
                    '.sidebar-link[href="#' + entry.target.id + '"]'
                );

                if (activeLink) {
                    activeLink.classList.add("active");
                }

            }

        });

    }, {
        rootMargin: "-20% 0px -65% 0px"
    });

    sections.forEach(function (section) {
        observer.observe(section);
    });

    // Logout
    logoutButton.addEventListener("click", function () {

        sessionStorage.removeItem("loggedInUser");

        window.location.replace("login.html");

    });

});
