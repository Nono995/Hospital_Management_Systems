#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import re

# Lire le fichier
with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Remplacer setting_name par setting_key
content = content.replace("SELECT setting_name, setting_value FROM billing_settings", 
                         "SELECT setting_key, setting_value FROM billing_settings")
content = content.replace("row['setting_name']", "row['setting_key']")

# Écrire le fichier
with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Correction effectuee: setting_name -> setting_key")
