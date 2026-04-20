#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Remplacer la requête pour utiliser le catalogue d'hospitalisation
content = content.replace(
    "cursor.execute('SELECT id, name, description, price FROM services ORDER BY name')",
    "cursor.execute('SELECT id, name, description, price, category FROM hospitalisation_services_catalog ORDER BY category, name')"
)

# Remettre category dans le dictionnaire
old_dict = """services = [
            {
                'id': row['id'],

                'name': row['name'],
                'description': row['description'],

                'price': float(row['price']),

            }
            for row in cursor.fetchall()
        ]"""

new_dict = """services = [
            {
                'id': row['id'],
                'name': row['name'],
                'description': row['description'],
                'price': float(row['price']),
                'category': row['category']
            }
            for row in cursor.fetchall()
        ]"""

content = content.replace(old_dict, new_dict)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Route mise a jour pour utiliser hospitalisation_services_catalog")
