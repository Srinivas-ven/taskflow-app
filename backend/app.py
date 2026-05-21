from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="08680868",
    database="task_manager"
)

@app.route('/')
def home():
    return "Task Manager Backend Running"

@app.route('/test-db')
def test_db():

    cursor = db.cursor()

    cursor.execute("SELECT DATABASE();")

    result = cursor.fetchone()

    return jsonify({
        "database_connected": result
    })

# =========================
# REGISTER
# =========================

@app.route('/register', methods=['POST'])
def register():

    data = request.json

    username = data['username']
    email = data['email']
    password = data['password']

    cursor = db.cursor()

    query = """
    INSERT INTO users (username, email, password)
    VALUES (%s, %s, %s)
    """

    values = (username, email, password)

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "User registered successfully"
    })

# =========================
# LOGIN
# =========================

@app.route('/login', methods=['POST'])
def login():

    data = request.json

    email = data['email']
    password = data['password']

    cursor = db.cursor(dictionary=True)

    query = """
    SELECT * FROM users
    WHERE email = %s AND password = %s
    """

    values = (email, password)

    cursor.execute(query, values)

    user = cursor.fetchone()

    if user:

        return jsonify({
            "message": "Login successful",
            "user": user
        })

    else:

        return jsonify({
            "message": "Invalid email or password"
        }), 401

# =========================
# ADD TASK
# =========================

@app.route('/add-task', methods=['POST'])
def add_task():

    data = request.json

    title = data['title']
    description = data['description']
    user_id = data['user_id']

    cursor = db.cursor()

    query = """
    INSERT INTO tasks (title, description, status, user_id)
    VALUES (%s, %s, %s, %s)
    """

    values = (title, description, "Pending", user_id)

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "Task added successfully"
    })

# =========================
# GET TASKS
# =========================

@app.route('/tasks/<int:user_id>', methods=['GET'])
def get_tasks(user_id):

    cursor = db.cursor(dictionary=True)

    query = """
    SELECT * FROM tasks
    WHERE user_id = %s
    """

    values = (user_id,)

    cursor.execute(query, values)

    tasks = cursor.fetchall()

    return jsonify(tasks)

# =========================
# DELETE TASK
# =========================

@app.route('/delete-task/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):

    cursor = db.cursor()

    query = """
    DELETE FROM tasks
    WHERE id = %s
    """

    values = (task_id,)

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "Task deleted successfully"
    })

# =========================
# UPDATE TASK STATUS
# =========================

@app.route('/update-task/<int:task_id>', methods=['PUT'])
def update_task(task_id):

    data = request.json

    status = data['status']

    cursor = db.cursor()

    query = """
    UPDATE tasks
    SET status = %s
    WHERE id = %s
    """

    values = (status, task_id)

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "Task updated successfully"
    })

# =========================
# RUN APP
# =========================

if __name__ == '__main__':
    app.run(debug=True)