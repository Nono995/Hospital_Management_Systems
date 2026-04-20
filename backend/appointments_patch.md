# Patch pour améliorer la gestion des erreurs et la validation des dates

# Dans la route GET /appointments :
- Ajout d'extraction explicite de date/heure via SQL
- Logs détaillés des filtres et requêtes

# Dans la route POST /appointments :
- Validation du format datetime avant insertion
- Messages d'erreur plus explicites
- Meilleure gestion des exceptions

Modifications à faire manuellement dans app.py :

1. Dans GET /appointments, remplacer la requête SELECT par :
```sql
SELECT
    ma.*,
    p.name as patient_name,
    p.phone as patient_phone,
    u.name as doctor_name,
    s.name as scheduled_by_name,
    DATE(ma.appointment_datetime) as appointment_date,
    TIME(ma.appointment_datetime) as appointment_time
FROM medical_appointments ma
JOIN patients p ON ma.patient_id = p.id
JOIN users u ON ma.doctor_id = u.id
LEFT JOIN users s ON ma.scheduled_by = s.id
WHERE 1=1
```

2. Ajouter la validation datetime dans POST /appointments avant l'INSERT :
```python
# Valider le format de la date et l'heure
try:
    from datetime import datetime
    # Convertir en datetime pour valider le format
    dt = datetime.strptime(f"{data['appointment_date']} {data['appointment_time']}", '%Y-%m-%d %H:%M')
    appointment_datetime = dt.strftime('%Y-%m-%d %H:%M:00')
except ValueError as ve:
    print(f"❌ Format de date/heure invalide: {data['appointment_date']} {data['appointment_time']}")
    return jsonify({
        'status': 'error',
        'message': 'Format de date/heure invalide',
        'debug': str(ve)
    }), 400
```

3. Améliorer le bloc catch des exceptions :
```python
except Exception as e:
    conn.rollback()
    print('❌ Erreur création rendez-vous:')
    import traceback
    traceback.print_exc()
    print('👤 Utilisateur:', current_user)
    print('📦 Payload:', data)
    print('⚠️ Exception:', str(e))
    
    # Message d'erreur plus détaillé pour le débogage
    error_msg = f"Erreur lors de la création: {str(e)}"
    if 'appointment_datetime' in str(e):
        error_msg = "Format de date/heure invalide"
    elif 'foreign key constraint' in str(e).lower():
        error_msg = "ID patient ou médecin invalide"
        
    return jsonify({
        'status': 'error',
        'message': error_msg,
        'debug': str(e)
    }), 500
```