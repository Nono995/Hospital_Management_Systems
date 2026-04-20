#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Remplacer toutes les références à hospitalisation_services par hospitalisation_services_catalog
content = content.replace(
    "SELECT name, price FROM hospitalisation_services WHERE id = %s",
    "SELECT name, price FROM hospitalisation_services_catalog WHERE id = %s"
)

content = content.replace(
    "SELECT price, category FROM hospitalisation_services WHERE id = %s",
    "SELECT price, category FROM hospitalisation_services_catalog WHERE id = %s"
)

content = content.replace(
    "LEFT JOIN hospitalisation_services s ON i.service_id = s.id",
    "LEFT JOIN hospitalisation_services_catalog s ON i.service_id = s.id"
)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Toutes les references a hospitalisation_services corrigees")
