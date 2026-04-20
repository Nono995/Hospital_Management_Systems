import requests

s = requests.Session()
login = s.post('http://127.0.0.1:5000/auth/login', json={'email':'marco@gmail.com','password':'12345'})
print('login status', login.status_code, login.text)
if login.status_code==200:
    token = login.json().get('token')
    headers = {'Authorization': f'Bearer {token}'}
    payload={'visitId':48,'service':'Ophtalmologie','roomId':1,'bedId':1,'notes':'test','medicalCondition':'Test','expectedDuration':3,'services':[{'id':8,'quantity':1}]}
    h = s.post('http://127.0.0.1:5000/api/hospitalisations', json=payload, headers=headers)
    print('hosp status', h.status_code, h.text)
else:
    print('Login failed')
