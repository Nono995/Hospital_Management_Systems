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

hospitalisation_id = 34

r1 = s.get(f'{BASE}/api/hospitalisations/{hospitalisation_id}/services', headers=headers)
print('/services', r1.status_code, r1.text[:1000])

r2 = s.get(f'{BASE}/api/hospitalisations/{hospitalisation_id}/care-history', headers=headers)
print('/care-history', r2.status_code, r2.text[:1000])
