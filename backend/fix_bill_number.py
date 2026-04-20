#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Ajouter bill_number lors de la création de la facture
old_insert = """INSERT INTO hospitalisation_bills
            (hospitalisation_id, total_amount, status, generated_at)
            VALUES (%s, 0.00, 'pending', NOW())"""

new_insert = """INSERT INTO hospitalisation_bills
            (hospitalisation_id, bill_number, total_amount, status, generated_at)
            VALUES (%s, CONCAT('HOSP-', YEAR(NOW()), '-', LPAD(%s, 6, '0')), 0.00, 'pending', NOW())"""

content = content.replace(old_insert, new_insert)

# Mettre à jour l'appel pour passer hospitalisation_id deux fois
content = content.replace(
    "''', (hospitalisation_id,))\n\n        bill_id = cursor.lastrowid",
    "''', (hospitalisation_id, hospitalisation_id))\n\n        bill_id = cursor.lastrowid"
)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("bill_number ajoute a l'INSERT")
