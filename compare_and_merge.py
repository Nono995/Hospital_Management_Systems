#!/usr/bin/env python3
"""Compare les deux fichiers SQL et extrait les tables manquantes"""

import re

print("Comparaison des fichiers SQL...")

# Lire les deux fichiers
with open('backend/backups/hospital_db_complete_import.sql', 'r', encoding='utf-8', errors='ignore') as f:
    file1 = f.read()

with open('prefixed_import_cleanchars.sql', 'r', encoding='utf-8', errors='ignore') as f:
    file2 = f.read()

# Extraire les noms de tables de chaque fichier
def extract_tables(content):
    tables = re.findall(r'CREATE TABLE [`"]?(\w+)[`"]?', content, re.IGNORECASE)
    return set(tables)

tables1 = extract_tables(file1)
tables2 = extract_tables(file2)

print(f"\nTables dans hospital_db_complete_import.sql: {len(tables1)}")
print(f"Tables dans prefixed_import_cleanchars.sql: {len(tables2)}")

# Tables manquantes dans file1
missing_in_file1 = tables2 - tables1
print(f"\nTables manquantes dans hospital_db_complete_import.sql: {len(missing_in_file1)}")
for table in sorted(missing_in_file1):
    print(f"  - {table}")

# Tables manquantes dans file2
missing_in_file2 = tables1 - tables2
print(f"\nTables manquantes dans prefixed_import_cleanchars.sql: {len(missing_in_file2)}")
for table in sorted(missing_in_file2):
    print(f"  - {table}")

print("\n✅ Analyse terminée")
print("\nUtilisez import_complete.bat pour importer la base complète")
