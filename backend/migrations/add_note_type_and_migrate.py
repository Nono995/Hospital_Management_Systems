#!/usr/bin/env python3
"""
Migration helper: add `note_type` column to `care_notes` if absent,
then migrate existing notes that were prefixed like "[observation] ..."
into the new `note_type` column and remove the prefix from the content.

Usage (PowerShell):
    cd C:/Users/LEONEL/Desktop/Hosp_Ges_MVP/backend/migrations
    python ./add_note_type_and_migrate.py

This script reads DB connection settings from environment variables (or .env):
  MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DB

It is safe to run multiple times: it checks existence of column and only migrates rows where note_type is NULL.
"""

import os
import re
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv('MYSQL_HOST', 'localhost')
DB_USER = os.getenv('MYSQL_USER', 'root')
DB_PASS = os.getenv('MYSQL_PASSWORD', '')
DB_NAME = os.getenv('MYSQL_DB', 'hospital_db')

REGEX_PREFIX = re.compile(r'^\s*\[(?P<t>[^\]]+)\]\s*(?P<rest>.*)$')


def get_connection():
    return mysql.connector.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASS,
        database=DB_NAME,
        auth_plugin='mysql_native_password'
    )


def column_exists(cursor, table, column):
    cursor.execute(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s AND COLUMN_NAME=%s",
        (DB_NAME, table, column)
    )
    return cursor.fetchone()[0] > 0


def find_content_column(cursor):
    # Prefer 'note' then 'content'
    for col in ('note', 'content'):
        if column_exists(cursor, 'care_notes', col):
            return col
    return None


def add_note_type_column_if_missing(cursor):
    if not column_exists(cursor, 'care_notes', 'note_type'):
        print('Ajout de la colonne note_type à care_notes...')
        cursor.execute("ALTER TABLE care_notes ADD COLUMN note_type VARCHAR(64) NULL")
        print('Colonne note_type ajoutée')
        return True
    else:
        print('Colonne note_type déjà présente')
        return False


def migrate_prefixed_notes(cursor, content_col):
    # Select rows where note_type is null and content matches prefix
    cursor.execute(f"SELECT id, {content_col} FROM care_notes WHERE note_type IS NULL OR note_type = ''")
    rows = cursor.fetchall()
    to_update = []
    for r in rows:
        nid = r[0]
        text = r[1] or ''
        m = REGEX_PREFIX.match(text)
        if m:
            t = m.group('t').strip().lower()
            rest = m.group('rest') or ''
            to_update.append((t, rest, nid))

    print(f'Found {len(to_update)} prefixed notes to migrate')
    for t, rest, nid in to_update:
        cursor.execute(f"UPDATE care_notes SET note_type=%s, {content_col}=%s WHERE id=%s", (t, rest, nid))

    return len(to_update)


if __name__ == '__main__':
    print('Migration add_note_type_and_migrate starting...')
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        content_col = find_content_column(cursor)
        if not content_col:
            print('Aucune colonne de contenu (note/content) trouvée dans care_notes. Abandon.')
        else:
            print(f'Using content column: {content_col}')
            added = add_note_type_column_if_missing(cursor)
            migrated_count = migrate_prefixed_notes(cursor, content_col)
            conn.commit()
            print(f'Migration terminée. Colonne ajoutée: {added}. Notes migrées: {migrated_count}.')

    except mysql.connector.Error as err:
        print('Erreur MySQL:', err)
    except Exception as e:
        print('Erreur:', e)
    finally:
        try:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
        except:
            pass
