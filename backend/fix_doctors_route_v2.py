#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = None
for i, line in enumerate(lines):
    if "@app.route('/api/doctors/available'" in line:
        start_idx = i
        break

if start_idx is None:
    print("Route non trouvee")
    exit(1)

end_idx = None
for i in range(start_idx + 1, len(lines)):
    if lines[i].strip().startswith('@app.route'):
        end_idx = i
        break

if end_idx is None:
    end_idx = len(lines)

new_function = '''@app.route('/api/doctors/available', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_available_doctors():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['nurse', 'secretary']:
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT
                u.id,
                u.name,
                u.email,
                u.role,
                COUNT(DISTINCT c.id) as total_consultations
            FROM users u
            LEFT JOIN consultations c ON u.id = c.doctor_id
            WHERE u.role = 'doctor'
            GROUP BY u.id, u.name, u.email, u.role
            ORDER BY u.name
        """)
        
        doctors = cursor.fetchall()
        return jsonify({'status': 'success', 'doctors': doctors})
        
    except Exception as e:
        print(f"Erreur get_available_doctors: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

'''

new_lines = lines[:start_idx] + [new_function] + lines[end_idx:]

with open('app.py', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("Route corrigee - version ultra-simplifiee")
