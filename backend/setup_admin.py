#!/usr/bin/env python3
"""
Script pour créer un utilisateur administrateur pour AF-MED
"""

import mysql.connector
from werkzeug.security import generate_password_hash
from mysql.connector import Error

def setup_admin():
    """Créer un utilisateur administrateur"""
    
    print("🔐 CONFIGURATION ADMINISTRATEUR AF-MED")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Ajouter la colonne last_login si elle n'existe pas
        try:
            cursor.execute("""
                SELECT COUNT(*) 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = 'hospital_db' 
                AND TABLE_NAME = 'users' 
                AND COLUMN_NAME = 'last_login'
            """)
            
            column_exists = cursor.fetchone()[0] > 0
            
            if not column_exists:
                print("📝 Ajout de la colonne 'last_login'...")
                cursor.execute("ALTER TABLE users ADD COLUMN last_login DATETIME NULL")
                conn.commit()
                print("✅ Colonne 'last_login' ajoutée")
        except Exception as e:
            print(f"⚠️  Colonne last_login: {e}")
        
        # Créer l'administrateur
        admin_data = {
            'name': 'Administrateur Principal',
            'email': 'admin@afmed.cm',
            'password': 'admin123',
            'role': 'admin'
        }
        
        # Vérifier si cet email existe déjà
        cursor.execute("SELECT id FROM users WHERE email = %s", (admin_data['email'],))
        existing_user = cursor.fetchone()
        
        if existing_user:
            print(f"⚠️  L'utilisateur {admin_data['email']} existe déjà")
            
            # Mettre à jour le rôle vers admin
            cursor.execute("UPDATE users SET role = 'admin' WHERE email = %s", (admin_data['email'],))
            conn.commit()
            print(f"✅ Rôle mis à jour vers 'admin'")
        else:
            # Créer le nouvel admin
            hashed_password = generate_password_hash(admin_data['password'])
            
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, role, created_at)
                VALUES (%s, %s, %s, %s, NOW())
            """, (admin_data['name'], admin_data['email'], hashed_password, admin_data['role']))
            
            conn.commit()
            
            print(f"✅ Administrateur créé avec succès!")
        
        print(f"\n🎉 CONFIGURATION TERMINÉE!")
        print(f"=" * 50)
        print(f"📧 Email: {admin_data['email']}")
        print(f"🔑 Mot de passe: {admin_data['password']}")
        print(f"🌐 URL: http://localhost:3000/dashboard/admin")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    setup_admin()
