#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Remplacer la requête qui cause l'erreur
old_query = "cursor.execute('SELECT id, name, description, price, category FROM hospitalisation_services ORDER BY name')"
new_query = "cursor.execute('SELECT id, name, description, price FROM services ORDER BY name')"

content = content.replace(old_query, new_query)

# Retirer category de la construction du dictionnaire
old_dict = """services = [
            {

                'id': row['id'],
                'name': row['name'],

                'description': row['description'],
                'price': float(row['price']),

                'category': row['category']
            }
            for row in cursor.fetchall()
        ]"""

new_dict = """services = [
            {
                'id': row['id'],
                'name': row['name'],
                'description': row['description'],
                'price': float(row['price'])
            }
            for row in cursor.fetchall()
        ]"""

content = content.replace(old_dict, new_dict)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Route hospitalisation-services corrigee")
