#!/usr/bin/env python3
"""Nettoie le fichier SQL pour corriger les erreurs de syntaxe"""

import re

print("Nettoyage du fichier SQL...")

# Lire le fichier
with open('prefixed_import_cleanchars.sql', 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()

# Échapper les apostrophes dans les INSERT
def escape_insert(match):
    line = match.group(0)
    # Remplacer ' par '' dans les valeurs entre parenthèses
    parts = line.split("VALUES")
    if len(parts) == 2:
        header = parts[0]
        values = parts[1]
        # Échapper les apostrophes dans les valeurs
        values = re.sub(r"'([^']*)'", lambda m: "'" + m.group(1).replace("'", "''") + "'", values)
        return header + "VALUES" + values
    return line

# Appliquer le nettoyage
content = re.sub(r'INSERT INTO.*?;', escape_insert, content, flags=re.DOTALL)

# Sauvegarder
with open('prefixed_import_cleanchars_clean.sql', 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ Fichier nettoyé: prefixed_import_cleanchars_clean.sql")
print("Utilisez ce fichier pour l'import")
