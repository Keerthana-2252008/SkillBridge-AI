
import os
from pathlib import Path
from functools import wraps

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from sqlalchemy import text
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired


# =================================
# 1. LOAD ENVIRONMENT VARIABLES
# =================================

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing in .env file")


# =================================
# 2. CREATE FLASK APPLICATION
# =================================

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv(
    "SECRET_KEY",
    "skillbridge-development-secret-change-this"
)

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

CORS(app)

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

token_serializer = URLSafeTimedSerializer(
    app.config["SECRET_KEY"]
)


# =================================
# 3. USER TABLE
# =================================

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(
        db.String(100),
        nullable=False
    )

    email = db.Column(
        db.String(120),
        unique=True,
        nullable=False
    )

    password = db.Column(
        db.String(255),
        nullable=False
    )

    role = db.Column(
        db.String(20),
        nullable=False,
        default="user"
    )

    career_goal = db.Column(
        db.String(100),
        nullable=True,
        default=None
    )


# =================================
# 4. SKILL TABLE
# =================================

class Skill(db.Model):
    __tablename__ = "skills"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    skill_name = db.Column(
        db.String(100),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=True
    )

    category = db.Column(
        db.String(100),
        nullable=True
    )


# =================================
# 5. LEARNING PROGRESS TABLE
# =================================

class LearningProgress(db.Model):
    __tablename__ = "learning_progress"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    skill_id = db.Column(
        db.Integer,
        db.ForeignKey("skills.id"),
        nullable=False
    )

    progress = db.Column(
        db.Integer,
        default=0
    )

    status = db.Column(
        db.String(50),
        default="Not Started"
    )


# =================================
# 6. GET AUTHENTICATED USER
# =================================

def get_authenticated_user():

    authorization = request.headers.get("Authorization")

    if not authorization or not authorization.startswith("Bearer "):
        return None, (
            jsonify({
                "error": "Authentication required. Please login."
            }),
            401
        )

    token = authorization.split(" ", 1)[1]

    try:
        token_data = token_serializer.loads(
            token,
            max_age=3600
        )

    except SignatureExpired:
        return None, (
            jsonify({
                "error": "Login session expired. Please login again."
            }),
            401
        )

    except BadSignature:
        return None, (
            jsonify({
                "error": "Invalid authentication token"
            }),
            401
        )

    user_id = token_data.get("user_id")

    if not user_id:
        return None, (
            jsonify({
                "error": "Invalid token data"
            }),
            401
        )

    user = db.session.get(User, user_id)

    if not user:
        return None, (
            jsonify({
                "error": "User account not found"
            }),
            401
        )

    return user, None


# =================================
# 7. USER AUTHENTICATION DECORATOR
# =================================

def user_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        user, error = get_authenticated_user()

        if error:
            return error

        g.current_user = user

        return function(*args, **kwargs)

    return wrapper


# =================================
# 8. ADMIN AUTHENTICATION DECORATOR
# =================================

def admin_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        user, error = get_authenticated_user()

        if error:
            return error

        if user.role != "admin":
            return jsonify({
                "error": "Admin access denied"
            }), 403

        g.current_user = user

        return function(*args, **kwargs)

    return wrapper


# =================================
# 9. USER REGISTRATION API
# =================================

@app.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({
            "error": "All fields are required"
        }), 400

    name = name.strip()
    email = email.strip().lower()

    if not name:
        return jsonify({
            "error": "Name cannot be empty"
        }), 400

    if User.query.filter_by(email=email).first():
        return jsonify({
            "error": "Email already registered"
        }), 409

    hashed_password = bcrypt.generate_password_hash(
        password
    ).decode("utf-8")

    new_user = User(
        name=name,
        email=email,
        password=hashed_password,
        role="user"
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        "message": "User registered successfully!",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role
    }), 201


# =================================
# 10. USER LOGIN API
# =================================

@app.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({
            "error": "Email and password are required"
        }), 400

    email = email.strip().lower()

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    if not bcrypt.check_password_hash(
        user.password,
        password
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    access_token = token_serializer.dumps({
        "user_id": user.id
    })

    return jsonify({
        "message": "Login successful!",
        "user_id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "access_token": access_token
    }), 200


# =================================
# 11. GET USER PROFILE API
# USER LOGIN REQUIRED
# =================================

@app.route("/profile", methods=["GET"])
@user_required
def get_profile():

    current_user = g.current_user

    return jsonify({
        "user_id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "career_goal": current_user.career_goal
    }), 200


# =================================
# 12. UPDATE USER CAREER GOAL API
# USER LOGIN REQUIRED
# =================================

@app.route("/profile", methods=["PUT"])
@user_required
def update_profile():

    current_user = g.current_user

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    career_goal = data.get("career_goal")

    allowed_career_goals = [
        "Software Developer",
        "AI Engineer",
        "Data Analyst",
        "Web Developer",
        "Data Engineer"
    ]

    if career_goal not in allowed_career_goals:
        return jsonify({
            "error": "Please select a valid career goal"
        }), 400

    current_user.career_goal = career_goal

    db.session.commit()

    return jsonify({
        "message": "Career goal saved successfully!",
        "career_goal": current_user.career_goal
    }), 200


# =================================
# 13. ADD SKILL API
# ADMIN ONLY
# =================================

@app.route("/skills", methods=["POST"])
@admin_required
def add_skill():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    skill_name = data.get("skill_name")
    description = data.get("description")
    category = data.get("category")

    if not skill_name or not skill_name.strip():
        return jsonify({
            "error": "Skill name is required"
        }), 400

    new_skill = Skill(
        skill_name=skill_name.strip(),
        description=description,
        category=category
    )

    db.session.add(new_skill)
    db.session.commit()

    return jsonify({
        "message": "Skill added successfully!",
        "skill_id": new_skill.id,
        "skill_name": new_skill.skill_name,
        "category": new_skill.category
    }), 201


# =================================
# 14. GET ALL SKILLS API
# PUBLIC
# =================================

@app.route("/skills", methods=["GET"])
def get_skills():

    skills = Skill.query.all()

    skill_list = []

    for skill in skills:
        skill_list.append({
            "id": skill.id,
            "skill_name": skill.skill_name,
            "name": skill.skill_name,
            "description": skill.description,
            "category": skill.category
        })

    return jsonify(skill_list), 200


# =================================
# 15. UPDATE SKILL API
# ADMIN ONLY
# =================================

@app.route("/skills/<int:skill_id>", methods=["PUT"])
@admin_required
def update_skill(skill_id):

    skill = db.session.get(Skill, skill_id)

    if not skill:
        return jsonify({
            "error": "Skill not found"
        }), 404

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    skill_name = data.get("skill_name")
    description = data.get("description")
    category = data.get("category")

    if skill_name is not None:
        if not skill_name.strip():
            return jsonify({
                "error": "Skill name cannot be empty"
            }), 400

        skill.skill_name = skill_name.strip()

    if description is not None:
        skill.description = description

    if category is not None:
        skill.category = category

    db.session.commit()

    return jsonify({
        "message": "Skill updated successfully!",
        "skill_name": skill.skill_name,
        "description": skill.description,
        "category": skill.category
    }), 200


# =================================
# 16. DELETE SKILL API
# ADMIN ONLY
# =================================

@app.route("/skills/<int:skill_id>", methods=["DELETE"])
@admin_required
def delete_skill(skill_id):

    skill = db.session.get(Skill, skill_id)

    if not skill:
        return jsonify({
            "error": "Skill not found"
        }), 404

    linked_progress = LearningProgress.query.filter_by(
        skill_id=skill_id
    ).first()

    if linked_progress:
        return jsonify({
            "error": "This skill is linked to learning progress. Remove its progress records before deleting the skill."
        }), 409

    db.session.delete(skill)
    db.session.commit()

    return jsonify({
        "message": "Skill deleted successfully!"
    }), 200


# =================================
# 17. ADD LEARNING PROGRESS API
# USER LOGIN REQUIRED
# =================================

@app.route("/progress", methods=["POST"])
@user_required
def add_progress():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    current_user = g.current_user

    user_id = current_user.id
    skill_id = data.get("skill_id")
    progress = data.get("progress", 0)
    status = data.get("status", "Not Started")

    requested_user_id = data.get("user_id")

    if requested_user_id is not None:
        if str(requested_user_id) != str(current_user.id):
            return jsonify({
                "error": "You can only add progress to your own account"
            }), 403

    if skill_id is None:
        return jsonify({
            "error": "Skill ID is required"
        }), 400

    skill = db.session.get(Skill, skill_id)

    if not skill:
        return jsonify({
            "error": "Skill not found"
        }), 404

    if type(progress) != int or not 0 <= progress <= 100:
        return jsonify({
            "error": "Progress must be between 0 and 100"
        }), 400

    new_progress = LearningProgress(
        user_id=user_id,
        skill_id=skill_id,
        progress=progress,
        status=status
    )

    db.session.add(new_progress)
    db.session.commit()

    return jsonify({
        "message": "Learning progress added successfully!",
        "user_id": user_id,
        "skill_id": skill_id,
        "progress": progress,
        "status": status
    }), 201


# =================================
# 18. GET LEARNING PROGRESS API
# USER LOGIN REQUIRED
# =================================

@app.route("/progress", methods=["GET"])
@user_required
def get_progress():

    current_user = g.current_user

    requested_user_id = request.args.get(
        "user_id",
        type=int
    )

    if requested_user_id is not None:
        if requested_user_id != current_user.id:
            return jsonify({
                "error": "You can only view your own learning progress"
            }), 403

    progress_list = LearningProgress.query.filter_by(
        user_id=current_user.id
    ).all()

    result = []

    for item in progress_list:

        skill = db.session.get(
            Skill,
            item.skill_id
        )

        result.append({
            "id": item.id,
            "user_id": item.user_id,
            "skill_id": item.skill_id,
            "skill_name": skill.skill_name if skill else None,
            "progress": item.progress,
            "status": item.status
        })

    return jsonify(result), 200


# =================================
# 19. UPDATE LEARNING PROGRESS API
# OWNER ONLY
# =================================

@app.route("/progress/<int:progress_id>", methods=["PUT"])
@user_required
def update_progress(progress_id):

    current_user = g.current_user

    item = db.session.get(
        LearningProgress,
        progress_id
    )

    if not item:
        return jsonify({
            "error": "Progress record not found"
        }), 404

    if item.user_id != current_user.id:
        return jsonify({
            "error": "You can only update your own learning progress"
        }), 403

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    progress = data.get("progress")
    status = data.get("status")

    if progress is not None:

        if type(progress) != int or not 0 <= progress <= 100:
            return jsonify({
                "error": "Progress must be between 0 and 100"
            }), 400

        item.progress = progress

    if status is not None:
        item.status = status

    db.session.commit()

    return jsonify({
        "message": "Learning progress updated successfully!",
        "progress": item.progress,
        "status": item.status
    }), 200


# =================================
# 20. DELETE LEARNING PROGRESS API
# OWNER ONLY
# =================================

@app.route("/progress/<int:progress_id>", methods=["DELETE"])
@user_required
def delete_progress(progress_id):

    current_user = g.current_user

    item = db.session.get(
        LearningProgress,
        progress_id
    )

    if not item:
        return jsonify({
            "error": "Progress record not found"
        }), 404

    if item.user_id != current_user.id:
        return jsonify({
            "error": "You can only delete your own learning progress"
        }), 403

    db.session.delete(item)
    db.session.commit()

    return jsonify({
        "message": "Learning progress deleted successfully!"
    }), 200


# =================================
# 21. ADMIN DASHBOARD STATISTICS
# =================================

@app.route("/admin/stats", methods=["GET"])
@admin_required
def admin_stats():

    total_users = User.query.count()
    total_skills = Skill.query.count()
    total_progress = LearningProgress.query.count()

    completed_progress = LearningProgress.query.filter_by(
        status="Completed"
    ).count()

    average_progress = db.session.query(
        db.func.avg(LearningProgress.progress)
    ).scalar()

    if average_progress is None:
        average_progress = 0

    return jsonify({
        "total_users": total_users,
        "total_skills": total_skills,
        "total_progress": total_progress,
        "completed_progress": completed_progress,
        "average_progress": round(
            float(average_progress),
            2
        )
    }), 200


# =================================
# 22. ADMIN GET ALL USERS
# =================================

@app.route("/admin/users", methods=["GET"])
@admin_required
def admin_get_users():

    users = User.query.order_by(
        User.id.desc()
    ).all()

    user_list = []

    for user in users:
        user_list.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        })

    return jsonify(user_list), 200


# =================================
# 23. ADMIN UPDATE USER ROLE
# =================================

@app.route("/admin/users/<int:user_id>/role", methods=["PUT"])
@admin_required
def admin_update_user_role(user_id):

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "error": "User not found"
        }), 404

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    role = data.get("role")

    if role not in ["admin", "user"]:
        return jsonify({
            "error": "Role must be admin or user"
        }), 400

    user.role = role
    db.session.commit()

    return jsonify({
        "message": "User role updated successfully!",
        "user_id": user.id,
        "role": user.role
    }), 200


# =================================
# 24. ADMIN DELETE USER
# =================================

@app.route("/admin/users/<int:user_id>", methods=["DELETE"])
@admin_required
def admin_delete_user(user_id):

    current_user = g.current_user

    if user_id == current_user.id:
        return jsonify({
            "error": "You cannot delete your own admin account"
        }), 400

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "error": "User not found"
        }), 404

    LearningProgress.query.filter_by(
        user_id=user.id
    ).delete()

    db.session.delete(user)
    db.session.commit()

    return jsonify({
        "message": "User deleted successfully!"
    }), 200


# =================================
# 25. ADMIN GET SKILLS
# =================================

@app.route("/admin/skills", methods=["GET"])
@admin_required
def admin_get_skills():

    skills = Skill.query.all()

    return jsonify([
        {
            "id": skill.id,
            "skill_name": skill.skill_name,
            "description": skill.description,
            "category": skill.category
        }
        for skill in skills
    ]), 200


# =================================
# 26. ADMIN ADD SKILL
# =================================

@app.route("/admin/skills", methods=["POST"])
@admin_required
def admin_add_skill():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    skill_name = data.get("skill_name")

    if not skill_name or not skill_name.strip():
        return jsonify({
            "error": "Skill name is required"
        }), 400

    new_skill = Skill(
        skill_name=skill_name.strip(),
        description=data.get("description"),
        category=data.get("category")
    )

    db.session.add(new_skill)
    db.session.commit()

    return jsonify({
        "message": "Skill added successfully!",
        "skill_id": new_skill.id
    }), 201


# =================================
# 27. ADMIN UPDATE SKILL
# =================================

@app.route("/admin/skills/<int:skill_id>", methods=["PUT"])
@admin_required
def admin_update_skill(skill_id):

    skill = db.session.get(Skill, skill_id)

    if not skill:
        return jsonify({
            "error": "Skill not found"
        }), 404

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Please provide JSON data"
        }), 400

    if "skill_name" in data:
        skill_name = data["skill_name"]

        if not skill_name or not skill_name.strip():
            return jsonify({
                "error": "Skill name cannot be empty"
            }), 400

        skill.skill_name = skill_name.strip()

    if "description" in data:
        skill.description = data["description"]

    if "category" in data:
        skill.category = data["category"]

    db.session.commit()

    return jsonify({
        "message": "Skill updated successfully!"
    }), 200


# =================================
# 28. ADMIN DELETE SKILL
# =================================

@app.route("/admin/skills/<int:skill_id>", methods=["DELETE"])
@admin_required
def admin_delete_skill(skill_id):

    skill = db.session.get(Skill, skill_id)

    if not skill:
        return jsonify({
            "error": "Skill not found"
        }), 404

    linked_progress = LearningProgress.query.filter_by(
        skill_id=skill_id
    ).first()

    if linked_progress:
        return jsonify({
            "error": "This skill is linked to learning progress. Remove its progress records before deleting the skill."
        }), 409

    db.session.delete(skill)
    db.session.commit()

    return jsonify({
        "message": "Skill deleted successfully!"
    }), 200


# =================================
# 29. HOME API
# =================================

@app.route("/")
def home():

    return jsonify({
        "message": "Welcome to SkillBridge AI!",
        "status": "Application is running successfully"
    })


# =================================
# 30. DATABASE CONNECTION TEST API
# =================================

@app.route("/db-test")
def database_test():

    try:
        db.session.execute(text("SELECT 1"))

        return jsonify({
            "message": "PostgreSQL connected successfully!",
            "database": "skillbridge_db",
            "status": "Connected"
        })

    except Exception as e:

        db.session.rollback()

        return jsonify({
            "message": "Database connection failed",
            "error": str(e)
        }), 500


# =================================
# 31. CREATE AND UPDATE DATABASE
# =================================

if __name__ == "__main__":

    with app.app_context():

        db.create_all()

        # Add role column if it does not exist
        db.session.execute(text("""
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS role
            VARCHAR(20)
            NOT NULL
            DEFAULT 'user'
        """))

        # Add career_goal column if it does not exist
        db.session.execute(text("""
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS career_goal
            VARCHAR(100)
            DEFAULT NULL
        """))

        db.session.commit()

        print("Database tables created successfully!")
        print("User roles are ready!")
        print("Career goal column is ready!")

    app.run(debug=True)
