import mysql.connector
from mysql.connector import Error
from datetime import datetime

# MySQL connection parameters
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,   # Update as needed
    'user': 'root',  # Update as needed
    'password': 'Dip@167710',  # Update as needed
    'database': 'rag_app'  # Update as needed
}

def get_db_connection():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def create_application_logs():
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute('''CREATE TABLE IF NOT EXISTS application_logs (
                            id INT AUTO_INCREMENT PRIMARY KEY,
                            session_id VARCHAR(255),
                            user_query TEXT,
                            gpt_response TEXT,
                            model VARCHAR(255),
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                        )''')
        conn.commit()
        cursor.close()
        conn.close()

def create_document_store():
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute('''CREATE TABLE IF NOT EXISTS document_store (
                            id INT AUTO_INCREMENT PRIMARY KEY,
                            filename VARCHAR(255),
                            upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                        )''')
        conn.commit()
        cursor.close()
        conn.close()

def insert_application_logs(session_id, user_query, gpt_response, model):
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute('INSERT INTO application_logs (session_id, user_query, gpt_response, model) VALUES (%s, %s, %s, %s)',
                       (session_id, user_query, gpt_response, model))
        conn.commit()
        cursor.close()
        conn.close()

def get_chat_history(session_id):
    conn = get_db_connection()
    messages = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute('SELECT user_query, gpt_response FROM application_logs WHERE session_id = %s ORDER BY created_at', (session_id,))
        for user_query, gpt_response in cursor.fetchall():
            messages.extend([
                {"role": "human", "content": user_query},
                {"role": "ai", "content": gpt_response}
            ])
        cursor.close()
        conn.close()
    return messages

def insert_document_record(filename):
    conn = get_db_connection()
    file_id = None
    if conn:
        cursor = conn.cursor()
        cursor.execute('INSERT INTO document_store (filename) VALUES (%s)', (filename,))
        file_id = cursor.lastrowid
        conn.commit()
        cursor.close()
        conn.close()
    return file_id

def delete_document_record(file_id):
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute('DELETE FROM document_store WHERE id = %s', (file_id,))
        conn.commit()
        cursor.close()
        conn.close()
    return True

def get_all_documents():
    conn = get_db_connection()
    documents = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute('SELECT id, filename, upload_timestamp FROM document_store ORDER BY upload_timestamp DESC')
        documents = cursor.fetchall()
        cursor.close()
        conn.close()
    return documents

# Initialize the database tables
create_application_logs()
create_document_store()
