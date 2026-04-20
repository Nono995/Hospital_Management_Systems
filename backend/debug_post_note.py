import requests

BASE = 'http://127.0.0.1:5000'

s = requests.Session()
login = s.post(BASE + '/auth/login', json={'email':'marco@gmail.com','password':'12345'})
print('login status', login.status_code)
if login.status_code != 200:
    print('Login failed', login.text)
    exit(1)

token = login.json().get('token')
headers = {'Authorization': f'Bearer {token}'}

payload = {'type':'observation','note':'Note de test ajoutée via debug script'}

r = s.post(f'{BASE}/api/hospitalisations/34/notes', json=payload, headers=headers)
print('/notes', r.status_code, r.text)
