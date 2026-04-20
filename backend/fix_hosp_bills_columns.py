#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Corriger created_at -> generated_at pour hospitalisation_bills
content = content.replace(
    "(hospitalisation_id, total_amount, status, created_at)\n            VALUES (%s, 0.00, 'pending', NOW())",
    "(hospitalisation_id, total_amount, status, generated_at)\n            VALUES (%s, 0.00, 'pending', NOW())"
)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Colonne created_at -> generated_at corrigee")
