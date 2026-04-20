#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open('app.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Trouver et remplacer la ligne avec category
for i, line in enumerate(lines):
    if "'category': row['category']" in line:
        lines[i] = line.replace("'category': row['category']", "")
        print(f"Ligne {i+1} corrigee")

with open('app.py', 'w', encoding='utf-8') as f:
    f.writelines(lines)

print("Correction terminee")
