#!/usr/bin/env python3
"""Script pour corriger le fichier SQL avant import"""

import re

# Lire le fichier SQL
with open('backend/backups/hospital_db_complete_import.sql', 'r', encoding='utf-8') as f:
    content = f.read()

# Supprimer les insertions dans care_notes (table manquante)
content = re.sub(
    r'-- Insertion.*?care_notes.*?;',
    '-- Insertion care_notes supprimée (table manquante)',
    content,
    flags=re.DOTALL
)

# Échapper les apostrophes dans les INSERT
def escape_quotes(match):
    insert_statement = match.group(0)
    # Remplacer les apostrophes simples par des doubles apostrophes dans les valeurs
    return insert_statement.replace("'", "''")

# Sauvegarder le fichier corrigé
output_file = 'backend/backups/hospital_db_fixed.sql'
with open(output_file, 'w', encoding='utf-8') as f:
    f.write(content)

print(f"✅ Fichier SQL corrigé: {output_file}")
print("Vous pouvez maintenant l'importer dans phpMyAdmin")
