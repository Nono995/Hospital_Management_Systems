import mysql.connector, os
from dotenv import load_dotenv
load_dotenv()

conn = mysql.connector.connect(
    host=os.getenv('MYSQL_HOST','localhost'),
    user=os.getenv('MYSQL_USER','root'),
    password=os.getenv('MYSQL_PASSWORD',''),
    database=os.getenv('MYSQL_DB','hospital_db'),
    auth_plugin='mysql_native_password'
)
cursor = conn.cursor()
cursor.execute("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s", (os.getenv('MYSQL_DB','hospital_db'), 'care_notes'))
cols = [r[0] for r in cursor.fetchall()]
print('care_notes columns =', cols)
cursor.close()
conn.close()
