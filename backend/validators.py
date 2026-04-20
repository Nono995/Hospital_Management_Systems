def validate_appointment_data(data):
    """Valider les données d'un rendez-vous"""
    required_fields = ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']
    for field in required_fields:
        if not data.get(field):
            return False, f'Champ requis manquant: {field}'

    try:
        from datetime import datetime
        # Valider le format de la date et l'heure
        dt = datetime.strptime(f"{data['appointment_date']} {data['appointment_time']}", '%Y-%m-%d %H:%M')
        if dt < datetime.now():
            return False, 'La date du rendez-vous ne peut pas être dans le passé'
        return True, dt.strftime('%Y-%m-%d %H:%M:00')
    except ValueError as ve:
        return False, f'Format de date/heure invalide: {ve}'